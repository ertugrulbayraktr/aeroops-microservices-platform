package com.airline.flightworker.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AircraftDTO {

    private String acRegNo;
    private String aircraftType;
    private String aircraftSubtype;
}
