package com.eventcraft.eventplatform.registration;

import java.util.List;

public record PagedParticipantsResponse(
        List<ParticipantDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages
) {
}
