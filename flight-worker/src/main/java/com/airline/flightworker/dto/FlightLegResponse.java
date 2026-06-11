package com.airline.flightworker.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/**
 * Dışarıya dönen normalize edilmiş görünüm: aircraft iç içe bir nesne,
 * crew üyeleri liste halinde.
 */
@Getter
@Setter
@NoArgsConstructor
public class FlightLegResponse extends FlightLegBaseDTO {

    private Long id;
    private AircraftDTO aircraft;
    private List<CrewDTO> crew;
}
