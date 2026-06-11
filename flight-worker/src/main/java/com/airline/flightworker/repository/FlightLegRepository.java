package com.airline.flightworker.repository;

import com.airline.flightworker.entity.FlightLeg;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@ApplicationScoped
public class FlightLegRepository implements PanacheRepository<FlightLeg> {

    public Optional<FlightLeg> findByLegId(String legId) {
        return find("legId", legId).firstResultOptional();
    }

    public boolean deleteByLegId(String legId) {
        return delete("legId", legId) > 0;
    }

    /**
     * Verilen filtrelerden null olmayanları sorguya ekleyerek dinamik arama yapar.
     * "1=1" hilesi, her koşulu " and ..." olarak eklemeyi mümkün kılar.
     */
    public List<FlightLeg> search(LocalDate udor, String carrier, String departureAirport,
                                  String arrivalAirport, String statusCode) {
        StringBuilder query = new StringBuilder("1=1");
        Map<String, Object> params = new HashMap<>();

        if (udor != null) {
            query.append(" and udor = :udor");
            params.put("udor", udor);
        }
        if (carrier != null && !carrier.isBlank()) {
            query.append(" and carrier = :carrier");
            params.put("carrier", carrier);
        }
        if (departureAirport != null && !departureAirport.isBlank()) {
            query.append(" and departureAirport = :departureAirport");
            params.put("departureAirport", departureAirport);
        }
        if (arrivalAirport != null && !arrivalAirport.isBlank()) {
            query.append(" and arrivalAirport = :arrivalAirport");
            params.put("arrivalAirport", arrivalAirport);
        }
        if (statusCode != null && !statusCode.isBlank()) {
            query.append(" and statusCode = :statusCode");
            params.put("statusCode", statusCode);
        }

        return find(query + " order by scheduledOffBlockTime", params).list();
    }
}
