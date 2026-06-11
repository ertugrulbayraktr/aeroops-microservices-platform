package com.airline.flightservice.client;

import com.airline.flightservice.dto.FlightLegRequest;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

/**
 * Worker'a giden HTTP cagrilarinin arayuzu. Quarkus REST Client, donus tipi
 * Response olsa bile 4xx/5xx yanitlarda WebApplicationException firlatir;
 * Resource katmanindaki forward() bunu yakalayip yaniti aynen iletir.
 * Baglanti hic kurulamazsa ProcessingException firlar -> 503.
 */
@Path("/legs")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RegisterRestClient(configKey = "flight-worker")
public interface FlightWorkerClient {

    @POST
    Response create(FlightLegRequest request);

    @GET
    Response search(@QueryParam("udor") String udor,
                    @QueryParam("carrier") String carrier,
                    @QueryParam("departureAirport") String departureAirport,
                    @QueryParam("arrivalAirport") String arrivalAirport,
                    @QueryParam("statusCode") String statusCode);

    @GET
    @Path("/{legId}")
    Response getByLegId(@PathParam("legId") String legId);

    @GET
    @Path("/{legId}/history")
    Response history(@PathParam("legId") String legId);

    @PUT
    @Path("/{legId}")
    Response update(@PathParam("legId") String legId, FlightLegRequest request);

    @DELETE
    @Path("/{legId}")
    Response delete(@PathParam("legId") String legId);
}
