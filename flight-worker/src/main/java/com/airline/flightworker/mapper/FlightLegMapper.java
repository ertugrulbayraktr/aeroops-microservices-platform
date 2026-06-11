package com.airline.flightworker.mapper;

import com.airline.flightworker.dto.AircraftDTO;
import com.airline.flightworker.dto.CrewDTO;
import com.airline.flightworker.dto.FlightLegRequest;
import com.airline.flightworker.dto.FlightLegResponse;
import com.airline.flightworker.entity.Aircraft;
import com.airline.flightworker.entity.Crew;
import com.airline.flightworker.entity.FlightLeg;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;

/**
 * DTO ile Entity arasındaki dönüşümlerin tek adresi.
 * Aircraft burada set edilmez; find-or-create iş mantığı olduğu için
 * service katmanında yapılır.
 */
@ApplicationScoped
public class FlightLegMapper {

    public void applyRequest(FlightLeg entity, FlightLegRequest request) {
        entity.setUdor(request.getUdor());
        entity.setCarrier(request.getCarrier());
        entity.setLegId(request.getLegId());
        entity.setFlightNumber(request.getFlightNumber());
        entity.setSuffix(request.getSuffix());
        entity.setCallCode(request.getCallCode());
        entity.setDepartureAirport(request.getDepartureAirport());
        entity.setArrivalAirport(request.getArrivalAirport());
        entity.setServiceType(request.getServiceType());
        entity.setScheduledOffBlockTime(request.getScheduledOffBlockTime());
        entity.setScheduledInBlockTime(request.getScheduledInBlockTime());
        entity.setEstimatedOffBlockTime(request.getEstimatedOffBlockTime());
        entity.setEstimatedInBlockTime(request.getEstimatedInBlockTime());
        entity.setActualOffBlockTime(request.getActualOffBlockTime());
        entity.setActualInBlockTime(request.getActualInBlockTime());
        entity.setScheduledTakeOffTime(request.getScheduledTakeOffTime());
        entity.setScheduledLandingTime(request.getScheduledLandingTime());
        entity.setEstimatedTakeOffTime(request.getEstimatedTakeOffTime());
        entity.setEstimatedLandingTime(request.getEstimatedLandingTime());
        entity.setActualTakeOffTime(request.getActualTakeOffTime());
        entity.setActualLandingTime(request.getActualLandingTime());
        entity.setEstimatedDelayDuration(request.getEstimatedDelayDuration());
        entity.setStatusCode(request.getStatusCode());
        entity.setDepartureGate(request.getDepartureGate());
        entity.setArrivalGate(request.getArrivalGate());
        entity.setOpenForCheckin(request.getOpenForCheckin());
        entity.setActualDelayDuration(request.getActualDelayDuration());
        entity.setDepStand(request.getDepStand());
        entity.setArrStand(request.getArrStand());
        entity.setCtot(request.getCtot());
        entity.setChangeReason(request.getChangeReason());
        entity.setRescheduledDepartureAirport(request.getRescheduledDepartureAirport());
        entity.setRescheduledArrivalAirport(request.getRescheduledArrivalAirport());
        entity.setBoardingStartDate(request.getBoardingStartDate());
        entity.setEstimatedEnrouteTime(request.getEstimatedEnrouteTime());
        entity.setTraffic(request.getTraffic());
        entity.setSlotStatus(request.getSlotStatus());
        entity.setLegVersion(request.getLegVersion());
        entity.setActualLandingTimeLocal(request.getActualLandingTimeLocal());
        entity.setActualTakeOffTimeLocal(request.getActualTakeOffTimeLocal());
        entity.setScheduledLandingTimeLocal(request.getScheduledLandingTimeLocal());
        entity.setScheduledTakeOffTimeLocal(request.getScheduledTakeOffTimeLocal());
        entity.setUdorLocal(request.getUdorLocal());
        entity.setFlightId(request.getFlightId());
        entity.setEstimatedOffBlockTimeLocal(request.getEstimatedOffBlockTimeLocal());
        entity.setEstimatedTakeOffTimeLocal(request.getEstimatedTakeOffTimeLocal());
        entity.setEstimatedLandingTimeLocal(request.getEstimatedLandingTimeLocal());
        entity.setMarker(request.getMarker());
        entity.setAlternativeAirport(request.getAlternativeAirport());

        entity.replaceCrew(toCrewEntities(request.getCrew()));
    }

    public FlightLegResponse toResponse(FlightLeg entity) {
        FlightLegResponse response = new FlightLegResponse();
        response.setId(entity.getId());
        response.setUdor(entity.getUdor());
        response.setCarrier(entity.getCarrier());
        response.setLegId(entity.getLegId());
        response.setFlightNumber(entity.getFlightNumber());
        response.setSuffix(entity.getSuffix());
        response.setCallCode(entity.getCallCode());
        response.setDepartureAirport(entity.getDepartureAirport());
        response.setArrivalAirport(entity.getArrivalAirport());
        response.setServiceType(entity.getServiceType());
        response.setScheduledOffBlockTime(entity.getScheduledOffBlockTime());
        response.setScheduledInBlockTime(entity.getScheduledInBlockTime());
        response.setEstimatedOffBlockTime(entity.getEstimatedOffBlockTime());
        response.setEstimatedInBlockTime(entity.getEstimatedInBlockTime());
        response.setActualOffBlockTime(entity.getActualOffBlockTime());
        response.setActualInBlockTime(entity.getActualInBlockTime());
        response.setScheduledTakeOffTime(entity.getScheduledTakeOffTime());
        response.setScheduledLandingTime(entity.getScheduledLandingTime());
        response.setEstimatedTakeOffTime(entity.getEstimatedTakeOffTime());
        response.setEstimatedLandingTime(entity.getEstimatedLandingTime());
        response.setActualTakeOffTime(entity.getActualTakeOffTime());
        response.setActualLandingTime(entity.getActualLandingTime());
        response.setEstimatedDelayDuration(entity.getEstimatedDelayDuration());
        response.setStatusCode(entity.getStatusCode());
        response.setDepartureGate(entity.getDepartureGate());
        response.setArrivalGate(entity.getArrivalGate());
        response.setOpenForCheckin(entity.getOpenForCheckin());
        response.setActualDelayDuration(entity.getActualDelayDuration());
        response.setDepStand(entity.getDepStand());
        response.setArrStand(entity.getArrStand());
        response.setCtot(entity.getCtot());
        response.setChangeReason(entity.getChangeReason());
        response.setRescheduledDepartureAirport(entity.getRescheduledDepartureAirport());
        response.setRescheduledArrivalAirport(entity.getRescheduledArrivalAirport());
        response.setBoardingStartDate(entity.getBoardingStartDate());
        response.setEstimatedEnrouteTime(entity.getEstimatedEnrouteTime());
        response.setTraffic(entity.getTraffic());
        response.setSlotStatus(entity.getSlotStatus());
        response.setLegVersion(entity.getLegVersion());
        response.setActualLandingTimeLocal(entity.getActualLandingTimeLocal());
        response.setActualTakeOffTimeLocal(entity.getActualTakeOffTimeLocal());
        response.setScheduledLandingTimeLocal(entity.getScheduledLandingTimeLocal());
        response.setScheduledTakeOffTimeLocal(entity.getScheduledTakeOffTimeLocal());
        response.setUdorLocal(entity.getUdorLocal());
        response.setFlightId(entity.getFlightId());
        response.setEstimatedOffBlockTimeLocal(entity.getEstimatedOffBlockTimeLocal());
        response.setEstimatedTakeOffTimeLocal(entity.getEstimatedTakeOffTimeLocal());
        response.setEstimatedLandingTimeLocal(entity.getEstimatedLandingTimeLocal());
        response.setMarker(entity.getMarker());
        response.setAlternativeAirport(entity.getAlternativeAirport());

        if (entity.getAircraft() != null) {
            Aircraft aircraft = entity.getAircraft();
            response.setAircraft(new AircraftDTO(
                    aircraft.getAcRegNo(),
                    aircraft.getAircraftType(),
                    aircraft.getAircraftSubtype()));
        }
        response.setCrew(toCrewDTOs(entity.getCrew()));
        return response;
    }

    private List<Crew> toCrewEntities(List<CrewDTO> dtos) {
        if (dtos == null) {
            return List.of();
        }
        return dtos.stream().map(dto -> {
            Crew crew = new Crew();
            crew.setStaffNumber(dto.getStaffNumber());
            crew.setFirstName(dto.getFirstName());
            crew.setLastName(dto.getLastName());
            crew.setRole(dto.getRole());
            return crew;
        }).toList();
    }

    private List<CrewDTO> toCrewDTOs(List<Crew> entities) {
        if (entities == null) {
            return List.of();
        }
        return entities.stream()
                .map(c -> new CrewDTO(c.getStaffNumber(), c.getFirstName(), c.getLastName(), c.getRole()))
                .toList();
    }
}
