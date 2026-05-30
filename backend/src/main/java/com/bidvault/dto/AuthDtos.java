package com.bidvault.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {
    public record LoginRequest(@Email String email, @NotBlank String password) {}
    public record RegisterRequest(
            @NotBlank String name,
            @Email String email,
            @NotBlank String password,
            String documentNumber,
            String phone
    ) {}
    public record UserResponse(Long id, String name, String email, String documentNumber, String phone, String role, String category) {}
}
