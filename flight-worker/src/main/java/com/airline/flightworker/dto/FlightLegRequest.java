package com.airline.flightworker.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/**
 * Yeni leg oluşturma / güncelleme isteği. Kafka mesajının formatıyla aynıdır:
 * aircraft bilgileri düz alanlar (acRegNo, aircraftType, aircraftSubtype),
 * crew ise mesajın içinde liste olarak gelir.
 */
@Getter
@Setter
@NoArgsConstructor
public class FlightLegRequest extends FlightLegBaseDTO {

    private String acRegNo;
    private String aircraftType;
    private String aircraftSubtype;
    private List<CrewDTO> crew;
}
