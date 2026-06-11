package com.airline.flightworker.entity;

import com.airline.flightworker.converter.AlternativeAirportListConverter;
import com.airline.flightworker.dto.AlternativeAirportDTO;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.envers.Audited;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "flight_leg")
@Audited
@Getter
@Setter
@NoArgsConstructor
public class FlightLeg extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate udor;
    private String carrier;

    @Column(name = "leg_id", unique = true)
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

    @Convert(converter = AlternativeAirportListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<AlternativeAirportDTO> alternativeAirport;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aircraft_id")
    private Aircraft aircraft;

    @OneToMany(mappedBy = "flightLeg", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Crew> crew = new ArrayList<>();

    public void replaceCrew(List<Crew> newCrew) {
        // orphanRemoval, koleksiyondan çıkarılan crew satırlarını DB'den de siler;
        // bu yüzden listeyi yenisiyle değiştirmek yerine içeriğini güncelliyoruz
        crew.clear();
        if (newCrew != null) {
            newCrew.forEach(member -> {
                member.setFlightLeg(this);
                crew.add(member);
            });
        }
    }
}
