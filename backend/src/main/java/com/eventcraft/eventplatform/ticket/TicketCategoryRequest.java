package com.eventcraft.eventplatform.ticket;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TicketCategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(max = 150, message = "Category name must be under 150 characters")
        String name,

        @Min(value = 0, message = "Quantity must be 0 or more")
        int quantity,

        Integer sortOrder
) {
}
