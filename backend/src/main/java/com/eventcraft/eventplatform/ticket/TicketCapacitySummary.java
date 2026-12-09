package com.eventcraft.eventplatform.ticket;

import java.time.Instant;
import java.util.List;

public record TicketCapacitySummary(
        Integer maxRegistrations,
        Instant regStart,
        Instant regEnd,
        long totalRegistered,
        Long overallRemaining,
        List<TicketCategoryResponse> categories
) {
}
