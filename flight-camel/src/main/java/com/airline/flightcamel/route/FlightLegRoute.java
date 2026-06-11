package com.airline.flightcamel.route;

import com.airline.flightcamel.repository.RawMessageRepository;
import com.airline.flightcamel.security.CamelTokenProvider;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.apache.camel.Exchange;
import org.apache.camel.builder.RouteBuilder;

/**
 * Sistemin entegrasyon omurgasi:
 *
 *   Kafka(flight-legs) -> MongoDB(RECEIVED) -> Flight Service POST /legs
 *                                               |-- 2xx -> PROCESSED
 *                                               |-- hata -> FAILED
 *
 * Mesaj once Mongo'ya yazilir; boylece sonraki adimlar patlasa bile
 * ham veri kaybolmaz (staging / raw data layer pattern'i).
 */
@ApplicationScoped
public class FlightLegRoute extends RouteBuilder {

    private static final String RAW_ID_HEADER = "rawMessageId";

    @Inject
    RawMessageRepository rawMessages;

    @Inject
    CamelTokenProvider tokenProvider;

    @Inject
    MeterRegistry meterRegistry;

    // Pipeline sagligini Grafana'da izlemek icin custom sayaclar.
    // Counter monotonik artar; Prometheus rate() ile dakikalik hiza cevirir.
    private Counter processedCounter;
    private Counter failedCounter;

    @Override
    public void configure() {

        processedCounter = Counter.builder("flight_messages_processed")
                .description("Number of Kafka messages successfully delivered to Flight Service")
                .register(meterRegistry);
        failedCounter = Counter.builder("flight_messages_failed")
                .description("Number of Kafka messages that failed processing")
                .register(meterRegistry);

        // Service'e iletim basarisiz olursa (4xx/5xx/baglanti hatasi)
        // mesaji FAILED isaretle; route'u oldurme, siradaki mesaja gec
        onException(Exception.class)
                .handled(true)
                .log("Mesaj islenemedi: ${exception.message}")
                .process(exchange -> {
                    String rawId = exchange.getIn().getHeader(RAW_ID_HEADER, String.class);
                    Exception cause = exchange.getProperty(Exchange.EXCEPTION_CAUGHT, Exception.class);
                    if (rawId != null) {
                        rawMessages.markFailed(rawId, cause != null ? cause.getMessage() : "bilinmeyen hata");
                    }
                    failedCounter.increment();
                });

        from("kafka:{{app.kafka.topic}}?brokers={{kafka.bootstrap.servers}}&autoOffsetReset=earliest")
                .routeId("flight-legs-ingest")
                .log("Kafka mesaji alindi: ${body}")

                // 1) Once ham veriyi Mongo'ya yaz (veri kaybina karsi sigorta)
                .process(exchange -> {
                    String payload = exchange.getIn().getBody(String.class);
                    String rawId = rawMessages.saveReceived(payload);
                    exchange.getIn().setHeader(RAW_ID_HEADER, rawId);
                })

                // 2) Kafka header'larini temizle, HTTP istegini hazirla
                .removeHeaders("kafka.*")
                .setHeader(Exchange.HTTP_METHOD, constant("POST"))
                .setHeader(Exchange.CONTENT_TYPE, constant("application/json"))
                .process(exchange ->
                        exchange.getIn().setHeader("Authorization", tokenProvider.bearerToken()))

                // 3) Flight Service'e ilet (token dogrulamasi + validasyon orada)
                .to("{{app.flight-service.url}}/legs")

                // 4) Buraya geldiysek Service 2xx dondu -> PROCESSED
                .process(exchange -> {
                    String rawId = exchange.getIn().getHeader(RAW_ID_HEADER, String.class);
                    rawMessages.markProcessed(rawId);
                    processedCounter.increment();
                })
                .log("Mesaj basariyla islendi (rawId=${header.rawMessageId})");
    }
}
