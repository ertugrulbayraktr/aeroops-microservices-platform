package com.airline.flightworker.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Envers audit kaydının tek bir revizyonu: kayıt o anda hangi haldeydi,
 * değişiklik tipi neydi (ADD/MOD/DEL) ve ne zaman oldu.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FlightLegHistoryEntry {

    private Number revision;
    private String revisionType;
    private Instant revisionDate;
    private FlightLegResponse data;
}
