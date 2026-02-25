package com.placement.dto;

import com.placement.model.Role;
import com.placement.validation.ValidRoleFields;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
@ValidRoleFields
public class AuthRequest {
    
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 50, message = "Password must be between 6 and 50 characters")
    private String password;
    
    @NotNull(message = "Role is required")
    private Role role;
    
    // Student specific fields
    private String branch;
    
    private Integer graduationYear;
    
    // Recruiter specific fields
    @Size(max = 100, message = "Company name must not exceed 100 characters")
    private String companyName;
}
