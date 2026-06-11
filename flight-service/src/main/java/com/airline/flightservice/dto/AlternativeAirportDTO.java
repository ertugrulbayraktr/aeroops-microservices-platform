package com.airline.flightservice.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AlternativeAirportDTO {

    private String airportCode;
    private String airportName;
    private String reason;
}
