package com.eventcraft.eventplatform.registration;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record PublicRegistrationRequest(
        @NotNull(message = "Please select a ticket category")
        Long ticketCategoryId,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        String email,

        @NotNull(message = "Form answers are required")
        Map<String, Object> answers
) {
}
