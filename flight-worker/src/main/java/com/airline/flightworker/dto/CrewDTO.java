package com.airline.flightworker.dto;

import com.airline.flightworker.entity.Crew;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CrewDTO {

    private String staffNumber;
    private String firstName;
    private String lastName;
    private Crew.CrewRole role;
}
