package com.eventcraft.eventplatform.event;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record DashboardResponse(
        long totalEvents,
        long activeEvents,
        long totalRegistrations,
        List<EventResponse> upcomingEvents,
        List<EventResponse> pastEvents,
        List<RecentRegistrationDto> recentRegistrations,
        List<DailyRegistrationPoint> dailyRegistrations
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

    public record DailyRegistrationPoint(
            LocalDate date,
            long count
    ) {}
}
