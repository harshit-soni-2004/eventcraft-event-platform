package com.eventcraft.eventplatform.event;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public record EventRequest(
        @NotBlank(message = "Event name is required")
        @Size(max = 200, message = "Event name must be under 200 characters")
        String name,

        String description,

        @Size(max = 100, message = "Category must be under 100 characters")
        String category,

        @NotNull(message = "Event date is required")
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate eventDate,

        @DateTimeFormat(iso = DateTimeFormat.ISO.TIME)
        LocalTime startTime,

        @DateTimeFormat(iso = DateTimeFormat.ISO.TIME)
        LocalTime endTime,

        @Size(max = 300, message = "Venue must be under 300 characters")
        String venue,

        @NotNull(message = "Event mode is required")
        EventMode mode,

        @Size(max = 150, message = "Organizer name must be under 150 characters")
        String organizerName,

        @Email(message = "Enter a valid contact email")
        @Size(max = 255)
        String contactEmail,

        @Size(max = 30)
        String contactPhone,

        Integer maxRegistrations,
        Instant regStart,
        Instant regEnd
) {
}
