package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.auth.AuthenticatedOrg;
import com.eventcraft.eventplatform.ticket.TicketCapacitySummary;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/events/{eventId}")
public class EventManagementController {

    private final EventManagementService eventManagementService;

    public EventManagementController(EventManagementService eventManagementService) {
        this.eventManagementService = eventManagementService;
    }

    @GetMapping("/stats")
    public TicketCapacitySummary stats(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId
    ) {
        return eventManagementService.getEventStats(principal.id(), eventId);
    }

    @GetMapping("/participants")
    public PagedParticipantsResponse listParticipants(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long ticketCategoryId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return eventManagementService.listParticipants(
                principal.id(), eventId, search, ticketCategoryId, fromDate, toDate, page, size
        );
    }

    @GetMapping("/participants/{registrationId}")
    public ParticipantDto getParticipant(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @PathVariable Long registrationId
    ) {
        return eventManagementService.getParticipant(principal.id(), eventId, registrationId);
    }

    @GetMapping("/participants/export")
    public void exportCsv(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            HttpServletResponse response
    ) throws IOException {
        String slug = eventManagementService.getEventSlugForExport(principal.id(), eventId);
        response.setContentType("text/csv; charset=UTF-8");
        response.setHeader(
                HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"participants-" + slug + ".csv\""
        );
        eventManagementService.writeParticipantsCsv(principal.id(), eventId, response.getWriter());
    }
}
