package com.eventcraft.eventplatform.event;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public record EventResponse(
        Long id,
        String name,
        String slug,
        String description,
        String category,
        LocalDate eventDate,
        LocalTime startTime,
        LocalTime endTime,
        String venue,
        EventMode mode,
        String organizerName,
        String contactEmail,
        String contactPhone,
        String bannerUrl,
        String logoUrl,
        EventStatus status,
        Integer maxRegistrations,
        Instant regStart,
        Instant regEnd,
        long registrationCount,
        Instant createdAt,
        Instant updatedAt
) {
    public static EventResponse from(Event event, long registrationCount) {
        return new EventResponse(
                event.getId(),
                event.getName(),
                event.getSlug(),
                event.getDescription(),
                event.getCategory(),
                event.getEventDate(),
                event.getStartTime(),
                event.getEndTime(),
                event.getVenue(),
                event.getMode(),
                event.getOrganizerName(),
                event.getContactEmail(),
                event.getContactPhone(),
                event.getBannerUrl(),
                event.getLogoUrl(),
                event.getStatus(),
                event.getMaxRegistrations(),
                event.getRegStart(),
                event.getRegEnd(),
                registrationCount,
                event.getCreatedAt(),
                event.getUpdatedAt()
        );
    }
}
