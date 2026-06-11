package com.airline.flightworker.repository;

import com.airline.flightworker.entity.Aircraft;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.Optional;

@ApplicationScoped
public class AircraftRepository implements PanacheRepository<Aircraft> {

    public Optional<Aircraft> findByAcRegNo(String acRegNo) {
        return find("acRegNo", acRegNo).firstResultOptional();
    }
}
