package com.eventcraft.eventplatform.ticket;

import com.eventcraft.eventplatform.auth.AuthenticatedOrg;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events/{eventId}/tickets")
public class TicketCategoryController {

    private final TicketCategoryService ticketCategoryService;

    public TicketCategoryController(TicketCategoryService ticketCategoryService) {
        this.ticketCategoryService = ticketCategoryService;
    }

    @GetMapping
    public TicketCapacitySummary getSummary(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId
    ) {
        return ticketCategoryService.getOwnedCapacitySummary(principal.id(), eventId);
    }

    @PutMapping("/settings")
    public TicketCapacitySummary updateSettings(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @Valid @RequestBody TicketCapacitySettingsRequest request
    ) {
        return ticketCategoryService.updateCapacitySettings(principal.id(), eventId, request);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketCategoryResponse create(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @Valid @RequestBody TicketCategoryRequest request
    ) {
        return ticketCategoryService.createCategory(principal.id(), eventId, request);
    }

    @PutMapping("/{categoryId}")
    public TicketCategoryResponse update(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @PathVariable Long categoryId,
            @Valid @RequestBody TicketCategoryRequest request
    ) {
        return ticketCategoryService.updateCategory(principal.id(), eventId, categoryId, request);
    }

    @DeleteMapping("/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @PathVariable Long categoryId
    ) {
        ticketCategoryService.deleteCategory(principal.id(), eventId, categoryId);
    }
}
