package com.eventcraft.eventplatform.registration;

import java.time.Instant;

public record PublicRegistrationResponse(
        String registrationCode,
        String eventName,
        String eventSlug,
        String ticketCategoryName,
        String email,
        Instant createdAt
) {
}
