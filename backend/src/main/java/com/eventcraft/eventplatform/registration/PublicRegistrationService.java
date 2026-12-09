package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventRepository;
import com.eventcraft.eventplatform.event.EventResponse;
import com.eventcraft.eventplatform.event.EventStatus;
import com.eventcraft.eventplatform.formfield.FormField;
import com.eventcraft.eventplatform.formfield.FormFieldDto;
import com.eventcraft.eventplatform.formfield.FormFieldRepository;
import com.eventcraft.eventplatform.formfield.FormFieldService;
import com.eventcraft.eventplatform.landingpage.LandingPageDto;
import com.eventcraft.eventplatform.landingpage.LandingPageService;
import com.eventcraft.eventplatform.ticket.TicketCapacitySummary;
import com.eventcraft.eventplatform.ticket.TicketCategory;
import com.eventcraft.eventplatform.ticket.TicketCategoryRepository;
import com.eventcraft.eventplatform.ticket.TicketCategoryService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class PublicRegistrationService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final EventRepository eventRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final FormFieldRepository formFieldRepository;
    private final RegistrationRepository registrationRepository;
    private final LandingPageService landingPageService;
    private final FormFieldService formFieldService;
    private final TicketCategoryService ticketCategoryService;
    private final DynamicFormValidator dynamicFormValidator;
    private final EmailService emailService;

    public PublicRegistrationService(
            EventRepository eventRepository,
            TicketCategoryRepository ticketCategoryRepository,
            FormFieldRepository formFieldRepository,
            RegistrationRepository registrationRepository,
            LandingPageService landingPageService,
            FormFieldService formFieldService,
            TicketCategoryService ticketCategoryService,
            DynamicFormValidator dynamicFormValidator,
            EmailService emailService
    ) {
        this.eventRepository = eventRepository;
        this.ticketCategoryRepository = ticketCategoryRepository;
        this.formFieldRepository = formFieldRepository;
        this.registrationRepository = registrationRepository;
        this.landingPageService = landingPageService;
        this.formFieldService = formFieldService;
        this.ticketCategoryService = ticketCategoryService;
        this.dynamicFormValidator = dynamicFormValidator;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public PublicEventResponse getPublicEvent(String slug) {
        Event event = eventRepository.findBySlug(slug)
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED || e.getStatus() == EventStatus.CLOSED)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        LandingPageDto landing = landingPageService.getPublicLandingPage(event);
        List<FormFieldDto> fields = formFieldService.getPublicFields(event.getId());
        TicketCapacitySummary tickets = ticketCategoryService.buildSummary(event);

        Instant now = Instant.now();
        boolean open = true;
        String message = "Registration is open";

        if (event.getStatus() == EventStatus.CLOSED) {
            open = false;
            message = "Registration is closed";
        } else if (event.getEventDate().isBefore(LocalDate.now())) {
            open = false;
            message = "This event has already ended";
        } else if (event.getRegStart() != null && now.isBefore(event.getRegStart())) {
            open = false;
            message = "Registration has not opened yet";
        } else if (event.getRegEnd() != null && now.isAfter(event.getRegEnd())) {
            open = false;
            message = "Registration has ended";
        } else if (tickets.categories().isEmpty()) {
            open = false;
            message = "No ticket categories are available yet";
        } else if (tickets.overallRemaining() != null && tickets.overallRemaining() <= 0) {
            open = false;
            message = "This event is sold out";
        } else if (tickets.categories().stream().noneMatch(c -> c.remainingSeats() > 0)) {
            open = false;
            message = "All ticket categories are sold out";
        }

        return new PublicEventResponse(
                EventResponse.from(event, tickets.totalRegistered()),
                landing,
                fields,
                tickets,
                open,
                message
        );
    }

    @Transactional
    public PublicRegistrationResponse register(String slug, PublicRegistrationRequest req) {
        Event lookup = eventRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        // Pessimistic write lock on the event row prevents overselling under concurrent requests
        Event event = eventRepository.findByIdForUpdate(lookup.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration is not open for this event");
        }
        if (event.getEventDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration is closed because the event date has passed");
        }

        Instant now = Instant.now();
        if (event.getRegStart() != null && now.isBefore(event.getRegStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration has not opened yet");
        }
        if (event.getRegEnd() != null && now.isAfter(event.getRegEnd())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration has ended");
        }

        TicketCategory category = ticketCategoryRepository
                .findByIdAndEventIdForUpdate(req.ticketCategoryId(), event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid ticket category"));

        String normalizedEmail = req.email().trim().toLowerCase(Locale.ROOT);
        if (registrationRepository.existsByEventIdAndEmailIgnoreCase(event.getId(), normalizedEmail)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "This email is already registered for this event",
                    Map.of("email", "Already registered for this event")
            );
        }

        long totalEventRegistrations = registrationRepository.countByEventId(event.getId());
        if (event.getMaxRegistrations() != null && totalEventRegistrations >= event.getMaxRegistrations()) {
            throw new ApiException(HttpStatus.CONFLICT, "This event is sold out");
        }

        long categoryRegistrations = registrationRepository.countByTicketCategoryId(category.getId());
        if (categoryRegistrations >= category.getQuantity()) {
            throw new ApiException(HttpStatus.CONFLICT, "Selected ticket category is sold out");
        }

        List<FormField> fields = formFieldRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId());
        dynamicFormValidator.validate(fields, req.answers());

        Registration registration = new Registration();
        registration.setEvent(event);
        registration.setTicketCategory(category);
        registration.setEmail(normalizedEmail);
        registration.setAnswers(req.answers());
        registration.setRegistrationCode(generateRegistrationCode(event.getSlug()));

        Registration saved = registrationRepository.save(registration);

        emailService.sendRegistrationConfirmation(
                saved.getEmail(),
                event.getName(),
                saved.getRegistrationCode(),
                category.getName(),
                event.getEventDate().toString(),
                event.getVenue()
        );

        return new PublicRegistrationResponse(
                saved.getRegistrationCode(),
                event.getName(),
                event.getSlug(),
                category.getName(),
                saved.getEmail(),
                saved.getCreatedAt()
        );
    }

    private String generateRegistrationCode(String slug) {
        String letters = slug.replaceAll("[^a-zA-Z]", "").toUpperCase(Locale.ROOT);
        String prefix = (letters.length() >= 2 ? letters.substring(0, 2) : "EV") + "27";
        StringBuilder code = new StringBuilder(prefix).append("-");
        for (int i = 0; i < 5; i++) {
            code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return code.toString();
    }
}
