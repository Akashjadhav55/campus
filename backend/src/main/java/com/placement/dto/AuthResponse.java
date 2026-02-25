package com.placement.dto;

import com.placement.model.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private Long userId;
    private Role role;
    private String name;
}
