package com.airline.flightworker.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.envers.Audited;

@Entity
@Table(name = "crew")
@Audited
@Getter
@Setter
@NoArgsConstructor
public class Crew extends PanacheEntityBase {

    public enum CrewRole {
        CAPTAIN,
        FIRST_OFFICER,
        PURSER,
        CABIN_ATTENDANT
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "staff_number", nullable = false)
    private String staffNumber;

    private String firstName;
    private String lastName;

    @Enumerated(EnumType.STRING)
    private CrewRole role;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flight_leg_id", nullable = false)
    private FlightLeg flightLeg;
}
