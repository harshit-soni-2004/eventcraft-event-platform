package com.eventcraft.eventplatform.event;

import java.time.Instant;
import java.util.List;

public record DashboardResponse(
        long totalEvents,
        long activeEvents,
        long totalRegistrations,
        List<EventResponse> upcomingEvents,
        List<EventResponse> pastEvents,
        List<RecentRegistrationDto> recentRegistrations
) {
    public record RecentRegistrationDto(
            Long id,
            String registrationCode,
            String email,
            Long eventId,
            String eventName,
            String ticketCategoryName,
            Instant createdAt
    ) {}
}
