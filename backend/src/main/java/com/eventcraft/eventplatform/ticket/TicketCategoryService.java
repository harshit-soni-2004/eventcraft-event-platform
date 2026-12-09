package com.eventcraft.eventplatform.ticket;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventRepository;
import com.eventcraft.eventplatform.event.EventService;
import com.eventcraft.eventplatform.registration.RegistrationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TicketCategoryService {

    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final EventService eventService;

    public TicketCategoryService(
            TicketCategoryRepository ticketCategoryRepository,
            RegistrationRepository registrationRepository,
            EventRepository eventRepository,
            EventService eventService
    ) {
        this.ticketCategoryRepository = ticketCategoryRepository;
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.eventService = eventService;
    }

    @Transactional(readOnly = true)
    public TicketCapacitySummary getOwnedCapacitySummary(Long orgId, Long eventId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        return buildSummary(event);
    }

    @Transactional(readOnly = true)
    public TicketCapacitySummary buildSummary(Event event) {
        List<TicketCategoryResponse> categories = ticketCategoryRepository
                .findByEventIdOrderBySortOrderAscIdAsc(event.getId())
                .stream()
                .map(tc -> TicketCategoryResponse.from(
                        tc,
                        registrationRepository.countByTicketCategoryId(tc.getId())
                ))
                .toList();

        long totalRegistered = registrationRepository.countByEventId(event.getId());
        Long overallRemaining;
        if (event.getMaxRegistrations() != null) {
            overallRemaining = Math.max(0L, event.getMaxRegistrations() - totalRegistered);
        } else if (!categories.isEmpty()) {
            overallRemaining = categories.stream().mapToLong(TicketCategoryResponse::remainingSeats).sum();
        } else {
            overallRemaining = null;
        }

        return new TicketCapacitySummary(
                event.getMaxRegistrations(),
                event.getRegStart(),
                event.getRegEnd(),
                totalRegistered,
                overallRemaining,
                categories
        );
    }

    @Transactional
    public TicketCapacitySummary updateCapacitySettings(
            Long orgId,
            Long eventId,
            TicketCapacitySettingsRequest req
    ) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        if (req.regStart() != null && req.regEnd() != null && req.regEnd().isBefore(req.regStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration end must be after registration start");
        }

        long totalRegistered = registrationRepository.countByEventId(event.getId());
        if (req.maxRegistrations() != null && req.maxRegistrations() < totalRegistered) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Max registrations cannot be less than current registrations (" + totalRegistered + ")"
            );
        }

        int categorySum = ticketCategoryRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId())
                .stream()
                .mapToInt(TicketCategory::getQuantity)
                .sum();
        if (req.maxRegistrations() != null && categorySum > req.maxRegistrations()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Sum of ticket category quantities (" + categorySum + ") exceeds max registrations (" + req.maxRegistrations() + ")"
            );
        }

        event.setMaxRegistrations(req.maxRegistrations());
        event.setRegStart(req.regStart());
        event.setRegEnd(req.regEnd());
        eventRepository.save(event);

        return buildSummary(event);
    }

    @Transactional
    public TicketCategoryResponse createCategory(
            Long orgId,
            Long eventId,
            TicketCategoryRequest req
    ) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        List<TicketCategory> existing = ticketCategoryRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId());

        int newSum = existing.stream().mapToInt(TicketCategory::getQuantity).sum() + req.quantity();
        validateConsistentWithMax(event, newSum);

        TicketCategory tc = new TicketCategory();
        tc.setEvent(event);
        tc.setName(req.name().trim());
        tc.setQuantity(req.quantity());
        tc.setSortOrder(req.sortOrder() != null ? req.sortOrder() : existing.size());

        TicketCategory saved = ticketCategoryRepository.save(tc);
        return TicketCategoryResponse.from(saved, 0);
    }

    @Transactional
    public TicketCategoryResponse updateCategory(
            Long orgId,
            Long eventId,
            Long categoryId,
            TicketCategoryRequest req
    ) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        TicketCategory tc = ticketCategoryRepository.findByIdAndEventId(categoryId, event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));

        long registered = registrationRepository.countByTicketCategoryId(tc.getId());
        if (req.quantity() < registered) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity cannot be less than existing registrations (" + registered + ")"
            );
        }

        List<TicketCategory> all = ticketCategoryRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId());
        int otherSum = all.stream()
                .filter(c -> !c.getId().equals(categoryId))
                .mapToInt(TicketCategory::getQuantity)
                .sum();
        validateConsistentWithMax(event, otherSum + req.quantity());

        tc.setName(req.name().trim());
        tc.setQuantity(req.quantity());
        if (req.sortOrder() != null) {
            tc.setSortOrder(req.sortOrder());
        }

        TicketCategory saved = ticketCategoryRepository.save(tc);
        return TicketCategoryResponse.from(saved, registered);
    }

    @Transactional
    public void deleteCategory(Long orgId, Long eventId, Long categoryId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        TicketCategory tc = ticketCategoryRepository.findByIdAndEventId(categoryId, event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));

        long registered = registrationRepository.countByTicketCategoryId(tc.getId());
        if (registered > 0) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a ticket category that already has registrations"
            );
        }
        ticketCategoryRepository.delete(tc);
    }

    private void validateConsistentWithMax(Event event, int totalCategoryQuantity) {
        if (event.getMaxRegistrations() != null && totalCategoryQuantity > event.getMaxRegistrations()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Total ticket category quantity (" + totalCategoryQuantity +
                            ") exceeds event max registrations (" + event.getMaxRegistrations() + ")"
            );
        }
    }
}
