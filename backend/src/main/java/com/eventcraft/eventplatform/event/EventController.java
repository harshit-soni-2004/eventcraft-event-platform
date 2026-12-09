package com.eventcraft.eventplatform.event;

import com.eventcraft.eventplatform.auth.AuthenticatedOrg;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public List<EventResponse> list(@AuthenticationPrincipal AuthenticatedOrg principal) {
        return eventService.listEvents(principal.id());
    }

    @GetMapping("/{id}")
    public EventResponse get(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        return eventService.getEvent(principal.id(), id);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public EventResponse create(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @Valid @ModelAttribute EventRequest request,
            @RequestPart(value = "banner", required = false) MultipartFile banner,
            @RequestPart(value = "logo", required = false) MultipartFile logo
    ) {
        return eventService.createEvent(principal.id(), request, banner, logo);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public EventResponse update(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id,
            @Valid @ModelAttribute EventRequest request,
            @RequestPart(value = "banner", required = false) MultipartFile banner,
            @RequestPart(value = "logo", required = false) MultipartFile logo
    ) {
        return eventService.updateEvent(principal.id(), id, request, banner, logo);
    }

    @PostMapping("/{id}/publish")
    public EventResponse publish(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        return eventService.updateStatus(principal.id(), id, EventStatus.PUBLISHED);
    }

    @PostMapping("/{id}/unpublish")
    public EventResponse unpublish(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        return eventService.updateStatus(principal.id(), id, EventStatus.DRAFT);
    }

    @PostMapping("/{id}/close")
    public EventResponse close(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        return eventService.updateStatus(principal.id(), id, EventStatus.CLOSED);
    }

    @PostMapping("/{id}/cancel")
    public EventResponse cancel(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        return eventService.updateStatus(principal.id(), id, EventStatus.CANCELLED);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long id
    ) {
        eventService.deleteEvent(principal.id(), id);
    }
}
