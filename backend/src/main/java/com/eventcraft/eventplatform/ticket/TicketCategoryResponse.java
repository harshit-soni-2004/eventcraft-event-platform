package com.eventcraft.eventplatform.ticket;

public record TicketCategoryResponse(
        Long id,
        String name,
        int quantity,
        int sortOrder,
        long registeredCount,
        long remainingSeats
) {
    public static TicketCategoryResponse from(TicketCategory tc, long registeredCount) {
        long remaining = Math.max(0L, tc.getQuantity() - registeredCount);
        return new TicketCategoryResponse(
                tc.getId(),
                tc.getName(),
                tc.getQuantity(),
                tc.getSortOrder(),
                registeredCount,
                remaining
        );
    }
}
