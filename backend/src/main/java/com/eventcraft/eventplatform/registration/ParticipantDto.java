package com.eventcraft.eventplatform.registration;

import java.time.Instant;
import java.util.Map;

public record ParticipantDto(
        Long id,
        String registrationCode,
        String email,
        Long ticketCategoryId,
        String ticketCategoryName,
        Map<String, Object> answers,
        Instant createdAt
) {
    public static ParticipantDto from(Registration r) {
        return new ParticipantDto(
                r.getId(),
                r.getRegistrationCode(),
                r.getEmail(),
                r.getTicketCategory().getId(),
                r.getTicketCategory().getName(),
                r.getAnswers(),
                r.getCreatedAt()
        );
    }
}
