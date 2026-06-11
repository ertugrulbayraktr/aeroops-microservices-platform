package com.airline.flightworker.resource;

import com.airline.flightworker.dto.FlightLegRequest;
import com.airline.flightworker.service.FlightLegService;
import jakarta.inject.Inject;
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

import java.time.LocalDate;

@Path("/legs")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FlightLegResource {

    @Inject
    FlightLegService service;

    @POST
    public Response create(FlightLegRequest request) {
        try {
            return Response.status(Response.Status.CREATED).entity(service.create(request)).build();
        } catch (FlightLegService.DuplicateLegException e) {
            return Response.status(Response.Status.CONFLICT)
                    .entity("{\"error\":\"" + e.getMessage() + "\"}")
                    .build();
        }
    }

    @GET
    public Response search(@QueryParam("udor") LocalDate udor,
                           @QueryParam("carrier") String carrier,
                           @QueryParam("departureAirport") String departureAirport,
                           @QueryParam("arrivalAirport") String arrivalAirport,
                           @QueryParam("statusCode") String statusCode) {
        return Response.ok(service.search(udor, carrier, departureAirport, arrivalAirport, statusCode)).build();
    }

    @GET
    @Path("/{legId}")
    public Response getByLegId(@PathParam("legId") String legId) {
        return service.findByLegId(legId)
                .map(leg -> Response.ok(leg).build())
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @GET
    @Path("/{legId}/history")
    public Response history(@PathParam("legId") String legId) {
        return Response.ok(service.history(legId)).build();
    }

    @PUT
    @Path("/{legId}")
    public Response update(@PathParam("legId") String legId, FlightLegRequest request) {
        return service.update(legId, request)
                .map(leg -> Response.ok(leg).build())
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @DELETE
    @Path("/{legId}")
    public Response delete(@PathParam("legId") String legId) {
        if (service.delete(legId)) {
            return Response.noContent().build();
        }
        return Response.status(Response.Status.NOT_FOUND).build();
    }
}
