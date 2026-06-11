package com.airline.flightworker.service;

import com.airline.flightworker.dto.FlightLegHistoryEntry;
import com.airline.flightworker.dto.FlightLegRequest;
import com.airline.flightworker.dto.FlightLegResponse;
import com.airline.flightworker.entity.Aircraft;
import com.airline.flightworker.entity.FlightLeg;
import com.airline.flightworker.mapper.FlightLegMapper;
import com.airline.flightworker.repository.AircraftRepository;
import com.airline.flightworker.repository.FlightLegRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.hibernate.envers.AuditReader;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.RevisionType;
import org.hibernate.envers.query.AuditEntity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class FlightLegService {

    @Inject
    FlightLegRepository repository;

    @Inject
    AircraftRepository aircraftRepository;

    @Inject
    FlightLegMapper mapper;

    @Inject
    EntityManager entityManager;

    /** Ayni legId ile ikinci kayit denemesinde firlatilir; Resource 409'a cevirir. */
    public static class DuplicateLegException extends RuntimeException {
        public DuplicateLegException(String legId) {
            super("A flight leg with this legId already exists: " + legId);
        }
    }

    @Transactional
    public FlightLegResponse create(FlightLegRequest request) {
        // Kafka at-least-once teslimat yapar: ayni mesaj iki kez gelebilir.
        // Unique constraint'in 500 vermesi yerine anlamli bir 409 donduruyoruz.
        if (repository.findByLegId(request.getLegId()).isPresent()) {
            throw new DuplicateLegException(request.getLegId());
        }
        FlightLeg entity = new FlightLeg();
        mapper.applyRequest(entity, request);
        entity.setAircraft(resolveAircraft(request));
        repository.persist(entity);
        return mapper.toResponse(entity);
    }

    @Transactional
    public Optional<FlightLegResponse> findByLegId(String legId) {
        return repository.findByLegId(legId).map(mapper::toResponse);
    }

    @Transactional
    public List<FlightLegResponse> search(LocalDate udor, String carrier, String departureAirport,
                                          String arrivalAirport, String statusCode) {
        return repository.search(udor, carrier, departureAirport, arrivalAirport, statusCode)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Transactional
    public Optional<FlightLegResponse> update(String legId, FlightLegRequest request) {
        Optional<FlightLeg> existing = repository.findByLegId(legId);
        if (existing.isEmpty()) {
            return Optional.empty();
        }
        FlightLeg entity = existing.get();
        mapper.applyRequest(entity, request);
        entity.setAircraft(resolveAircraft(request));
        return Optional.of(mapper.toResponse(entity));
    }

    @Transactional
    public boolean delete(String legId) {
        return repository.deleteByLegId(legId);
    }

    /**
     * Envers audit tablolarından bu leg'in tüm revizyonlarını okur.
     * Her revizyon: kayıt o anda hangi haldeydi + değişiklik tipi + zaman damgası.
     */
    @Transactional
    public List<FlightLegHistoryEntry> history(String legId) {
        AuditReader auditReader = AuditReaderFactory.get(entityManager);

        @SuppressWarnings("unchecked")
        List<Object[]> revisions = auditReader.createQuery()
                .forRevisionsOfEntity(FlightLeg.class, false, true)
                .add(AuditEntity.property("legId").eq(legId))
                .addOrder(AuditEntity.revisionNumber().asc())
                .getResultList();

        return revisions.stream().map(row -> {
            FlightLeg snapshot = (FlightLeg) row[0];
            org.hibernate.envers.DefaultRevisionEntity revisionEntity =
                    (org.hibernate.envers.DefaultRevisionEntity) row[1];
            RevisionType revisionType = (RevisionType) row[2];

            // DEL revizyonunda Envers entity'yi null döndürebilir; bu durumda data boş kalır
            FlightLegResponse data = snapshot != null ? mapper.toResponse(snapshot) : null;

            return new FlightLegHistoryEntry(
                    revisionEntity.getId(),
                    revisionType.name(),
                    Instant.ofEpochMilli(revisionEntity.getTimestamp()),
                    data);
        }).toList();
    }

    /**
     * Find-or-create: acRegNo daha önce görüldüyse mevcut aircraft kaydına bağlanır,
     * görülmediyse yeni kayıt açılır. Böylece aynı uçak tabloda tek satır olur.
     */
    private Aircraft resolveAircraft(FlightLegRequest request) {
        if (request.getAcRegNo() == null || request.getAcRegNo().isBlank()) {
            return null;
        }
        return aircraftRepository.findByAcRegNo(request.getAcRegNo())
                .map(existing -> {
                    // Aynı uçak için tip bilgisi mesajla birlikte güncellenmiş olabilir
                    if (request.getAircraftType() != null) {
                        existing.setAircraftType(request.getAircraftType());
                    }
                    if (request.getAircraftSubtype() != null) {
                        existing.setAircraftSubtype(request.getAircraftSubtype());
                    }
                    return existing;
                })
                .orElseGet(() -> {
                    Aircraft aircraft = new Aircraft();
                    aircraft.setAcRegNo(request.getAcRegNo());
                    aircraft.setAircraftType(request.getAircraftType());
                    aircraft.setAircraftSubtype(request.getAircraftSubtype());
                    aircraftRepository.persist(aircraft);
                    return aircraft;
                });
    }
}
