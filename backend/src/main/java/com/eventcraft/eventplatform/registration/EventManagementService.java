package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventService;
import com.eventcraft.eventplatform.formfield.FormField;
import com.eventcraft.eventplatform.formfield.FormFieldRepository;
import com.eventcraft.eventplatform.ticket.TicketCapacitySummary;
import com.eventcraft.eventplatform.ticket.TicketCategoryService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Locale;

@Service
public class EventManagementService {

    private final EventService eventService;
    private final TicketCategoryService ticketCategoryService;
    private final RegistrationRepository registrationRepository;
    private final FormFieldRepository formFieldRepository;

    public EventManagementService(
            EventService eventService,
            TicketCategoryService ticketCategoryService,
            RegistrationRepository registrationRepository,
            FormFieldRepository formFieldRepository
    ) {
        this.eventService = eventService;
        this.ticketCategoryService = ticketCategoryService;
        this.registrationRepository = registrationRepository;
        this.formFieldRepository = formFieldRepository;
    }

    @Transactional(readOnly = true)
    public TicketCapacitySummary getEventStats(Long orgId, Long eventId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        return ticketCategoryService.buildSummary(event);
    }

    @Transactional(readOnly = true)
    public PagedParticipantsResponse listParticipants(
            Long orgId,
            Long eventId,
            String search,
            Long ticketCategoryId,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size
    ) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        List<Registration> all = registrationRepository.findByEventIdOrderByCreatedAtDesc(event.getId());

        String query = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        List<ParticipantDto> filtered = all.stream()
                .filter(r -> ticketCategoryId == null || r.getTicketCategory().getId().equals(ticketCategoryId))
                .filter(r -> {
                    LocalDate createdDate = r.getCreatedAt().atOffset(ZoneOffset.UTC).toLocalDate();
                    if (fromDate != null && createdDate.isBefore(fromDate)) return false;
                    if (toDate != null && createdDate.isAfter(toDate)) return false;
                    return true;
                })
                .filter(r -> matchesSearch(r, query))
                .map(ParticipantDto::from)
                .toList();

        int safeSize = Math.max(1, Math.min(size, 100));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int fromIdx = Math.min(safePage * safeSize, totalItems);
        int toIdx = Math.min(fromIdx + safeSize, totalItems);

        return new PagedParticipantsResponse(
                filtered.subList(fromIdx, toIdx),
                safePage,
                safeSize,
                totalItems,
                totalPages
        );
    }

    @Transactional(readOnly = true)
    public ParticipantDto getParticipant(Long orgId, Long eventId, Long registrationId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        Registration reg = registrationRepository.findById(registrationId)
                .filter(r -> r.getEvent().getId().equals(event.getId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Participant not found"));
        return ParticipantDto.from(reg);
    }

    @Transactional(readOnly = true)
    public String getEventSlugForExport(Long orgId, Long eventId) {
        return eventService.getOwnedEvent(eventId, orgId).getSlug();
    }

    @Transactional(readOnly = true)
    public void writeParticipantsCsv(Long orgId, Long eventId, PrintWriter writer) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        List<FormField> fields = formFieldRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId());
        List<Registration> registrations = registrationRepository.findByEventIdOrderByCreatedAtDesc(event.getId());

        List<String> headers = new ArrayList<>();
        headers.add("Registration Code");
        headers.add("Email");
        headers.add("Ticket Category");
        headers.add("Registered At");
        for (FormField ff : fields) {
            headers.add(ff.getLabel());
        }
        writer.println(toCsvRow(headers));

        for (Registration r : registrations) {
            List<String> row = new ArrayList<>();
            row.add(r.getRegistrationCode());
            row.add(r.getEmail());
            row.add(r.getTicketCategory().getName());
            row.add(r.getCreatedAt().toString());
            for (FormField ff : fields) {
                Object val = r.getAnswers() != null ? r.getAnswers().get(String.valueOf(ff.getId())) : null;
                row.add(formatAnswer(val));
            }
            writer.println(toCsvRow(row));
        }
        writer.flush();
    }

    private boolean matchesSearch(Registration r, String query) {
        if (query.isEmpty()) return true;
        if (r.getRegistrationCode().toLowerCase(Locale.ROOT).contains(query)) return true;
        if (r.getEmail().toLowerCase(Locale.ROOT).contains(query)) return true;
        if (r.getAnswers() != null) {
            for (Object val : r.getAnswers().values()) {
                if (val != null && formatAnswer(val).toLowerCase(Locale.ROOT).contains(query)) {
                    return true;
                }
            }
        }
        return false;
    }

    private String formatAnswer(Object val) {
        if (val == null) return "";
        if (val instanceof Collection<?> c) {
            return String.join("; ", c.stream().map(String::valueOf).toList());
        }
        return String.valueOf(val);
    }

    private String toCsvRow(List<String> cells) {
        return String.join(",", cells.stream().map(this::escapeCsv).toList());
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        String safe = value;
        if (!safe.isEmpty()) {
            char first = safe.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                safe = "'" + safe;
            }
        }
        String escaped = safe.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n") || escaped.contains("\r")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }
}
