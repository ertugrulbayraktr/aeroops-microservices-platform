package com.airline.flightservice.resource;

import com.airline.flightservice.client.FlightWorkerClient;
import com.airline.flightservice.dto.FlightLegRequest;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.ProcessingException;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.rest.client.inject.RestClient;
import org.jboss.logging.Logger;

import java.util.function.Supplier;

/**
 * Sistemin dis dunyaya acilan kapisi. Token yoksa 401, rol yetersizse 403
 * cevaplarini Quarkus güvenlik katmani otomatik verir:
 * - GET istekleri: flight-viewer veya flight-admin rolu yeterli
 * - POST/PUT/DELETE: yalnizca flight-admin
 */
@Path("/legs")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FlightLegResource {

    private static final Logger LOG = Logger.getLogger(FlightLegResource.class);

    @Inject
    @RestClient
    FlightWorkerClient worker;

    @POST
    @RolesAllowed("flight-admin")
    public Response create(@NotNull(message = "request body must not be empty") @Valid FlightLegRequest request) {
        return forward(() -> worker.create(request));
    }

    @GET
    @RolesAllowed({"flight-viewer", "flight-admin"})
    public Response search(@QueryParam("udor") String udor,
                           @QueryParam("carrier") String carrier,
                           @QueryParam("departureAirport") String departureAirport,
                           @QueryParam("arrivalAirport") String arrivalAirport,
                           @QueryParam("statusCode") String statusCode) {
        return forward(() -> worker.search(udor, carrier, departureAirport, arrivalAirport, statusCode));
    }

    @GET
    @Path("/{legId}")
    @RolesAllowed({"flight-viewer", "flight-admin"})
    public Response getByLegId(@PathParam("legId") String legId) {
        return forward(() -> worker.getByLegId(legId));
    }

    @GET
    @Path("/{legId}/history")
    @RolesAllowed({"flight-viewer", "flight-admin"})
    public Response history(@PathParam("legId") String legId) {
        return forward(() -> worker.history(legId));
    }

    @PUT
    @Path("/{legId}")
    @RolesAllowed("flight-admin")
    public Response update(@PathParam("legId") String legId,
                           @NotNull(message = "request body must not be empty") @Valid FlightLegRequest request) {
        return forward(() -> worker.update(legId, request));
    }

    @DELETE
    @Path("/{legId}")
    @RolesAllowed("flight-admin")
    public Response delete(@PathParam("legId") String legId) {
        return forward(() -> worker.delete(legId));
    }

    /**
     * Worker'in yanitini status ve govdesiyle birlikte aynen iletir.
     * REST Client 4xx/5xx yanitlari WebApplicationException olarak firlatir;
     * onu yakalayip icindeki yaniti istemciye gecirmek bizim isimiz.
     * Worker'a hic ulasilamazsa (baglanti reddi, timeout) 503 doner.
     */
    private Response forward(Supplier<Response> call) {
        try {
            try (Response workerResponse = call.get()) {
                return copyResponse(workerResponse);
            }
        } catch (jakarta.ws.rs.WebApplicationException e) {
            try (Response workerResponse = e.getResponse()) {
                return copyResponse(workerResponse);
            }
        } catch (ProcessingException e) {
            LOG.error("Flight Worker'a ulasilamiyor", e);
            return Response.status(Response.Status.SERVICE_UNAVAILABLE)
                    .entity("{\"error\":\"Flight Worker service is currently unavailable\"}")
                    .build();
        }
    }

    private Response copyResponse(Response workerResponse) {
        String body = workerResponse.hasEntity()
                ? workerResponse.readEntity(String.class)
                : null;
        return Response.status(workerResponse.getStatus())
                .entity(body)
                .type(MediaType.APPLICATION_JSON)
                .build();
    }
}
