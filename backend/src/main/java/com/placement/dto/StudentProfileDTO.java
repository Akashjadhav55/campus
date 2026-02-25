package com.placement.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDTO {
    private Long id;
    
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100)
    private String name;
    
    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    private String email;
    
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits")
    private String phone;
    
    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "0.0", message = "CGPA must be at least 0.0")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
    private BigDecimal cgpa;
    
    @NotBlank(message = "Branch is required")
    private String branch;
    
    @NotNull(message = "Graduation year is required")
    @Min(value = 2020, message = "Invalid graduation year")
    @Max(value = 2030, message = "Invalid graduation year")
    private Integer graduationYear;
    
    private String skills;
    private String resume;
    private String github;
    private String linkedin;
    private String portfolio;
    private Integer applicationsCount;
    private Integer shortlistedCount;
}
