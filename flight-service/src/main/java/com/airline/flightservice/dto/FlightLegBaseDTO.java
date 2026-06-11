package com.airline.flightservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;

/**
 * Service, sistemin kapısı olduğu için validasyon kuralları burada yaşar:
 * kurala uymayan istek Worker'a hiç ulaşmadan 400 ile reddedilir.
 */
@Getter
@Setter
@NoArgsConstructor
public abstract class FlightLegBaseDTO {

    @NotNull(message = "udor (flight date) is required")
    private LocalDate udor;

    @NotBlank(message = "carrier is required")
    private String carrier;

    @NotBlank(message = "legId is required")
    private String legId;

    @NotBlank(message = "flightNumber is required")
    private String flightNumber;

    private String suffix;
    private String callCode;

    @NotBlank(message = "departureAirport is required")
    @Size(min = 3, max = 4, message = "departureAirport must be a 3-4 letter airport code")
    private String departureAirport;

    @NotBlank(message = "arrivalAirport is required")
    @Size(min = 3, max = 4, message = "arrivalAirport must be a 3-4 letter airport code")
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
