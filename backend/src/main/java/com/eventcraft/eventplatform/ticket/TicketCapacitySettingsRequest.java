package com.eventcraft.eventplatform.ticket;

import jakarta.validation.constraints.Min;
import java.time.Instant;

public record TicketCapacitySettingsRequest(
        @Min(value = 1, message = "Max registrations must be at least 1")
        Integer maxRegistrations,
        Instant regStart,
        Instant regEnd
) {
}
