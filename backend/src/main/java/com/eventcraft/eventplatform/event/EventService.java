package com.eventcraft.eventplatform.event;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.common.service.CloudinaryService;
import com.eventcraft.eventplatform.organization.Organization;
import com.eventcraft.eventplatform.organization.OrganizationRepository;
import com.eventcraft.eventplatform.registration.RegistrationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final OrganizationRepository organizationRepository;
    private final RegistrationRepository registrationRepository;
    private final CloudinaryService cloudinaryService;

    public EventService(
            EventRepository eventRepository,
            OrganizationRepository organizationRepository,
            RegistrationRepository registrationRepository,
            CloudinaryService cloudinaryService
    ) {
        this.eventRepository = eventRepository;
        this.organizationRepository = organizationRepository;
        this.registrationRepository = registrationRepository;
        this.cloudinaryService = cloudinaryService;
    }

    public Event getOwnedEvent(Long eventId, Long orgId) {
        return eventRepository.findByIdAndOrgId(eventId, orgId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listEvents(Long orgId) {
        return eventRepository.findByOrgIdOrderByEventDateDescCreatedAtDesc(orgId).stream()
                .map(e -> EventResponse.from(e, registrationRepository.countByEventId(e.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public EventResponse getEvent(Long orgId, Long eventId) {
        Event event = getOwnedEvent(eventId, orgId);
        return EventResponse.from(event, registrationRepository.countByEventId(event.getId()));
    }

    @Transactional
    public EventResponse createEvent(
            Long orgId,
            EventRequest req,
            MultipartFile banner,
            MultipartFile logo
    ) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Organization not found"));

        Event event = new Event();
        event.setOrg(org);
        event.setSlug(generateUniqueSlug(req.name()));
        applyRequest(event, req);
        event.setStatus(EventStatus.DRAFT);

        if (banner != null && !banner.isEmpty()) {
            event.setBannerUrl(cloudinaryService.uploadImage(banner, "banners"));
        }
        if (logo != null && !logo.isEmpty()) {
            event.setLogoUrl(cloudinaryService.uploadImage(logo, "event-logos"));
        }

        Event saved = eventRepository.save(event);
        return EventResponse.from(saved, 0);
    }

    @Transactional
    public EventResponse updateEvent(
            Long orgId,
            Long eventId,
            EventRequest req,
            MultipartFile banner,
            MultipartFile logo
    ) {
        Event event = getOwnedEvent(eventId, orgId);
        applyRequest(event, req);

        if (banner != null && !banner.isEmpty()) {
            event.setBannerUrl(cloudinaryService.uploadImage(banner, "banners"));
        }
        if (logo != null && !logo.isEmpty()) {
            event.setLogoUrl(cloudinaryService.uploadImage(logo, "event-logos"));
        }

        Event saved = eventRepository.save(event);
        return EventResponse.from(saved, registrationRepository.countByEventId(saved.getId()));
    }

    @Transactional
    public EventResponse updateStatus(Long orgId, Long eventId, EventStatus newStatus) {
        Event event = getOwnedEvent(eventId, orgId);
        event.setStatus(newStatus);
        Event saved = eventRepository.save(event);
        return EventResponse.from(saved, registrationRepository.countByEventId(saved.getId()));
    }

    @Transactional
    public void deleteEvent(Long orgId, Long eventId) {
        Event event = getOwnedEvent(eventId, orgId);
        eventRepository.delete(event);
    }

    private void applyRequest(Event event, EventRequest req) {
        if (req.regStart() != null && req.regEnd() != null && req.regEnd().isBefore(req.regStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration end must be after registration start");
        }
        if (req.maxRegistrations() != null && req.maxRegistrations() < 1) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Max registrations must be at least 1");
        }
        event.setName(req.name().trim());
        event.setDescription(trimOrNull(req.description()));
        event.setCategory(trimOrNull(req.category()));
        event.setEventDate(req.eventDate());
        event.setStartTime(req.startTime());
        event.setEndTime(req.endTime());
        event.setVenue(trimOrNull(req.venue()));
        event.setMode(req.mode());
        event.setOrganizerName(trimOrNull(req.organizerName()));
        event.setContactEmail(trimOrNull(req.contactEmail()));
        event.setContactPhone(trimOrNull(req.contactPhone()));
        event.setMaxRegistrations(req.maxRegistrations());
        event.setRegStart(req.regStart());
        event.setRegEnd(req.regEnd());
    }

    private String generateUniqueSlug(String name) {
        String base = SlugUtils.slugify(name);
        if (!eventRepository.existsBySlug(base)) {
            return base;
        }
        for (int i = 0; i < 10; i++) {
            String candidate = base + "-" + SlugUtils.randomSuffix(4);
            if (!eventRepository.existsBySlug(candidate)) {
                return candidate;
            }
        }
        return base + "-" + SlugUtils.randomSuffix(8);
    }

    private String trimOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
