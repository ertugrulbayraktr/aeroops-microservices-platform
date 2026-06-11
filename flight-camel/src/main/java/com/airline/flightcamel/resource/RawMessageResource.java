package com.airline.flightcamel.resource;

import com.airline.flightcamel.repository.RawMessageRepository;
import jakarta.inject.Inject;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.Map;

/**
 * Frontend'in "Kafka Mesajlari" ekrani icin: staging katmanindaki
 * ham mesajlari status'lariyla listeler.
 */
@Path("/raw-messages")
@Produces(MediaType.APPLICATION_JSON)
public class RawMessageResource {

    @Inject
    RawMessageRepository repository;

    @GET
    public List<? extends Map<String, Object>> list(@QueryParam("status") String status,
                                                    @QueryParam("limit") @DefaultValue("100") int limit) {
        return repository.list(status, Math.min(limit, 500));
    }
}
