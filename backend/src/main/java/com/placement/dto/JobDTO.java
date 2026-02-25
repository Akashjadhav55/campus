package com.placement.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobDTO {
    private Long id;
    
    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
    private String title;
    
    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;
    
    @NotBlank(message = "Company name is required")
    private String companyName;
    
    @NotBlank(message = "Location is required")
    private String location;
    
    @NotNull(message = "Salary is required")
    @Positive(message = "Salary must be positive")
    private BigDecimal salary;
    
    @NotNull(message = "CGPA requirement is required")
    @DecimalMin(value = "0.0", message = "CGPA must be at least 0.0")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
    private BigDecimal cgpaRequired;
    
    @NotNull(message = "Application deadline is required")
    private LocalDate applicationDeadline;
    
    @NotBlank(message = "Job type is required")
    private String jobType; // FULL_TIME, INTERNSHIP, CONTRACT
    
    @NotBlank(message = "Experience level is required")
    private String experienceLevel; // ENTRY, MID, SENIOR
    
    private String skills;
    private Integer openings;
    private Boolean isActive;
    private Long recruiterId;
    private String recruiterName;
    private String recruiterEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer applicantsCount;
}
