package com.airline.flightworker.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;

/**
 * FlightLeg'in hem istek hem yanıt DTO'larında ortak olan alanlar.
 * Aircraft ve crew alanları burada YOKTUR: istekte düz (flat) alanlar,
 * yanıtta iç içe (nested) nesneler olarak farklı temsil edilirler.
 */
@Getter
@Setter
@NoArgsConstructor
public abstract class FlightLegBaseDTO {

    private LocalDate udor;
    private String carrier;
    private String legId;
    private String flightNumber;
    private String suffix;
    private String callCode;
    private String departureAirport;
    private String arrivalAirport;
    private String serviceType;
    private LocalDateTime scheduledOffBlockTime;
    private OffsetDateTime scheduledInBlockTime;
    private OffsetDateTime estimatedOffBlockTime;
    private OffsetDateTime estimatedInBlockTime;
    private OffsetDateTime actualOffBlockTime;
    private OffsetDateTime actualInBlockTime;
    private OffsetDateTime scheduledTakeOffTime;
    private OffsetDateTime scheduledLandingTime;
    private OffsetDateTime estimatedTakeOffTime;
    private OffsetDateTime estimatedLandingTime;
    private OffsetDateTime actualTakeOffTime;
    private OffsetDateTime actualLandingTime;
    private Long estimatedDelayDuration;
    private String statusCode;
    private String departureGate;
    private String arrivalGate;
    private String openForCheckin;
    private Long actualDelayDuration;
    private String depStand;
    private String arrStand;
    private OffsetDateTime ctot;
    private String changeReason;
    private String rescheduledDepartureAirport;
    private String rescheduledArrivalAirport;
    private OffsetDateTime boardingStartDate;
    private Long estimatedEnrouteTime;
    private String traffic;
    private String slotStatus;
    private String legVersion;
    private LocalDateTime actualLandingTimeLocal;
    private LocalDateTime actualTakeOffTimeLocal;
    private LocalDateTime scheduledLandingTimeLocal;
    private LocalDateTime scheduledTakeOffTimeLocal;
    private LocalDate udorLocal;
    private String flightId;
    private LocalDateTime estimatedOffBlockTimeLocal;
    private LocalDateTime estimatedTakeOffTimeLocal;
    private LocalDateTime estimatedLandingTimeLocal;
    private String marker;
    private List<AlternativeAirportDTO> alternativeAirport;
}
