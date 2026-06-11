package com.airline.flightservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CrewDTO {

    @NotBlank(message = "crew.staffNumber is required")
    private String staffNumber;

    private String firstName;
    private String lastName;

    // Geçerli değerler Worker'daki CrewRole enum'unda tanımlıdır;
    // Service sözleşmeye sıkı bağlanmamak için String taşır
    private String role;
}
