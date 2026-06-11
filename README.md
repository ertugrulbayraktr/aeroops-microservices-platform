# AeroOps — Full-Stack Event-Driven Microservice Platform

A production-style microservice system that manages an airline's **flight leg** data end to end:
ingestion from Kafka, raw-data staging in MongoDB, token-secured validation at an API gateway,
relational persistence with full audit history, and a modern React operations dashboard.

## Screenshots

| Operations Dashboard | Grafana — Pipeline & Service Metrics |
|---|---|
| ![Operations dashboard](docs/screenshots/dashboard.png) | ![Grafana dashboard](docs/screenshots/grafana.png) |

| Audit History (Envers diff) | Distributed Trace (Jaeger) |
|---|---|
| ![Audit history](docs/screenshots/history.png) | ![Jaeger trace](docs/screenshots/jaeger.png) |

## Architecture

```
[Kafka Producer] ──▶ [Kafka: flight-legs] ──▶ [Camel Route (8082)]
                                                  │ 1. store raw message (status=RECEIVED)
                                              [MongoDB: flightops.raw_messages]
                                                  │ 2. POST with Keycloak service-account token
                                              [Flight Service (8081)]  ◀── token check + Bean Validation
                                                  │ 3. REST passthrough
                                              [Flight Worker (8080)]
                                                  │ 4. Panache ORM + Envers audit
                                              [PostgreSQL: flight_leg, crew, aircraft, *_aud]

[React UI (5173)] ──▶ Keycloak login (PKCE) ──▶ Flight Service (8081)
                  └─▶ Kafka message monitor ──▶ Camel (8082)

All backend services ──▶ OpenTelemetry (OTLP) ──▶ Jaeger (16686)
All backend services ──▶ /q/metrics ──▶ Prometheus (9090) ──┐
All backend services ──▶ <module>/logs ──▶ Promtail ──▶ Loki ─┴▶ Grafana (3000)
```

**Key design decisions**

- **Staging layer**: every Kafka message is stored raw in MongoDB *before* any processing.
  Its lifecycle is tracked with a `status` field (`RECEIVED → PROCESSED / FAILED`), so no data
  is ever lost and every failure is explainable.
- **Gateway pattern**: Flight Service owns no database. It verifies JWT tokens (401/403),
  validates payloads (400), forwards valid requests, and returns 503 when the Worker is down.
- **Audit everything**: Hibernate Envers records every change to `_aud` tables;
  `GET /legs/{legId}/history` exposes them and the UI renders a field-level diff timeline.
- **Idempotency-aware ingestion**: Kafka delivers at-least-once; duplicate `legId`s are
  rejected with `409 Conflict` and recorded as `FAILED` in the staging layer.
- **Aircraft normalization**: `acRegNo` uses find-or-create, so each aircraft is a single row
  referenced by many flight legs.

## Modules

| Module | Stack | Responsibility |
|---|---|---|
| `flight-worker` | Quarkus, Hibernate ORM Panache, Envers, PostgreSQL | System of record. CRUD + search + audit history. Layered: Resource → Service → Repository. |
| `flight-service` | Quarkus, OIDC, Hibernate Validator, REST Client | Public gateway. AuthN/AuthZ, validation, response passthrough, 503 fallback. |
| `flight-camel` | Quarkus, Apache Camel (Kafka/HTTP), MongoDB, OIDC Client | Integration backbone: Kafka → Mongo staging → Service. Exposes `/raw-messages`. |
| `flight-ops-ui` | React 19, Vite, TypeScript, Tailwind, TanStack Query, Recharts, keycloak-js | Dashboard, flight CRUD, audit history diff viewer, Kafka message monitor. Role-aware UI. |

## Ports

| Component | Port | Notes |
|---|---|---|
| Flight Worker | 8080 | internal — not exposed to browsers |
| Flight Service | 8081 | the only API the UI talks to |
| Flight Camel | 8082 | `/raw-messages` monitor endpoint |
| React UI (Vite dev) | 5173 | |
| PostgreSQL | 5433 | db `flightworker`, postgres/postgres |
| MongoDB | 27017 | db `flightops` |
| Kafka | 9092 | topic `flight-legs` |
| **Kafka UI** | **8090** | browse topics, messages, consumer groups |
| Keycloak | 8085 | realm `flight-ops`, admin console admin/admin |
| Jaeger | 16686 | distributed traces (OTLP ingest: 4317) |
| **Prometheus** | **9090** | scrapes `/q/metrics` of all three services |
| **Loki** | **3100** | log aggregation (fed by Promtail from each module's `logs/`) |
| **Grafana** | **3000** | admin/admin — auto-provisioned dashboard + Prometheus/Loki datasources |

## Running Locally (dev mode)

```powershell
# 1) Infrastructure (first run pulls images, takes a few minutes)
docker compose up -d

# 2) Backend services — each in its own terminal
mvn quarkus:dev -f flight-worker
mvn quarkus:dev -f flight-service
mvn quarkus:dev -f flight-camel

# 3) Frontend
cd flight-ops-ui
npm install
npm run dev
```

Open `http://localhost:5173` — you will be redirected to the Keycloak login page.

### Test users (realm `flight-ops`)

| User | Password | Role | Permissions |
|---|---|---|---|
| `opsadmin` | `opsadmin` | flight-admin | full CRUD |
| `opsviewer` | `opsviewer` | flight-viewer | read-only (write buttons hidden, API returns 403) |

The Camel module authenticates machine-to-machine via the `flight-camel` client
(client-credentials flow, secret `camel-secret`) whose service account carries `flight-admin`.

## Trying the Full Pipeline

```powershell
# Produce the sample message to Kafka
# (cmd /c type is used on purpose: PowerShell pipes add a BOM + trailing blank line)
cmd /c "type test-data\sample-flight-leg.json | docker exec -i flight-kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic flight-legs"
```

Then watch the message travel:

1. **Kafka UI** (`:8090`) — the message on the `flight-legs` topic and the `flight-camel` consumer group.
2. **UI → Kafka Messages** — staging record flips `RECEIVED → PROCESSED` (auto-refresh every 10 s).
3. **UI → Flights** — the new leg appears with aircraft and crew.
4. **Jaeger** (`:16686`) — a single trace spanning `flight-camel → flight-service → flight-worker`, SQL spans included.
5. Produce the same message again → a `FAILED` staging record with a 409 reason (duplicate detection).

## Health & Observability

- Health checks: `:8080/q/health`, `:8081/q/health`, `:8082/q/health` (includes DB/Mongo/Kafka liveness).
- Tracing: OpenTelemetry on all services (`camel-quarkus-opentelemetry` keeps the trace context across the Camel hop; `opentelemetry-jdbc` adds SQL spans).
- **Metrics**: every service exposes Prometheus-format metrics at `/q/metrics`
  (Micrometer — JVM, HTTP server, connection pool, Kafka consumer come for free).
  The Camel module additionally publishes two custom pipeline counters:
  `flight_messages_processed_total` and `flight_messages_failed_total`.
- **Grafana** (`:3000`, admin/admin) ships with a pre-provisioned **Flight Ops** dashboard:
  pipeline throughput, processed/failed totals, HTTP rate & latency per service,
  JVM heap, Kafka consumption rate, 5xx errors and DB pool usage.
  Prometheus targets can be checked at `:9090/targets` (all three should be UP
  once the services run in dev mode).
- **Logs**: every service also writes to `<module>/logs/<service>.log` (rotated at 10 MB).
  The Promtail container tails these files and ships them to **Loki**; query them in
  Grafana → Explore → Loki, e.g. `{service="flight-camel"}` or `{level="ERROR"}`.
  Together this completes the observability triad: **traces** (Jaeger) +
  **metrics** (Prometheus) + **logs** (Loki) — all correlated in one Grafana.
- Mongo `raw_messages` is indexed on `receivedAt` and `status` at startup.

## Production Builds

Every module ships a multi-stage `Dockerfile`:

```powershell
docker build -t flight-worker ./flight-worker
docker build -t flight-service ./flight-service
docker build -t flight-camel ./flight-camel
docker build -t flight-ops-ui --build-arg VITE_API_URL=https://api.example.com ./flight-ops-ui
```

All runtime endpoints are configurable through environment variables
(defaults target localhost for development):

| Variable | Used by | Default |
|---|---|---|
| `DB_URL` / `DB_USER` / `DB_PASSWORD` | worker | `jdbc:postgresql://localhost:5433/flightworker` / postgres / postgres |
| `WORKER_URL` | service | `http://localhost:8080` |
| `OIDC_AUTH_SERVER_URL` | service, camel | `http://localhost:8085/realms/flight-ops` |
| `OIDC_CLIENT_SECRET` | camel | `camel-secret` |
| `KAFKA_BROKERS` / `KAFKA_TOPIC` | camel | `localhost:9092` / `flight-legs` |
| `MONGO_URL` | camel | `mongodb://localhost:27017` |
| `FLIGHT_SERVICE_URL` | camel | `http://localhost:8081` |
| `CORS_ORIGINS` | service, camel | `http://localhost:5173` |
| `OTLP_ENDPOINT` | all backends | `http://localhost:4317` |
| `LOG_FILE` | all backends | `logs/<service-name>.log` |
| `VITE_API_URL` / `VITE_CAMEL_URL` / `VITE_KEYCLOAK_URL` | UI (build-time) | localhost defaults — see `flight-ops-ui/.env.example` |

> **Production checklist**: replace the Keycloak dev credentials and `camel-secret`,
> run Keycloak with `start` (not `start-dev`) behind TLS, point `CORS_ORIGINS` at your real
> UI origin, and switch `quarkus.hibernate-orm.database.generation` to a managed migration
> strategy (e.g. Flyway) once the schema stabilizes.

## API Summary (via gateway :8081, Bearer token required)

| Method | Path | Role | Notes |
|---|---|---|---|
| GET | `/legs?udor=&carrier=&departureAirport=&arrivalAirport=&statusCode=` | viewer | dynamic filters |
| GET | `/legs/{legId}` | viewer | includes aircraft + crew |
| GET | `/legs/{legId}/history` | viewer | Envers revisions (ADD/MOD/DEL) |
| POST | `/legs` | admin | 201, or 409 on duplicate legId |
| PUT | `/legs/{legId}` | admin | replaces crew, find-or-create aircraft |
| DELETE | `/legs/{legId}` | admin | 204; final state kept in audit |
| GET | `:8082/raw-messages?status=&limit=` | — | staging monitor (Camel module) |
