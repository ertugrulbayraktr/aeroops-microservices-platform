package com.airline.flightservice.dto;

import jakarta.validation.Valid;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class FlightLegRequest extends FlightLegBaseDTO {

    private String acRegNo;
    private String aircraftType;
    private String aircraftSubtype;

    // @Valid: listenin içindeki her CrewDTO'nun kuralları da denetlensin
    @Valid
    private List<CrewDTO> crew;
}
