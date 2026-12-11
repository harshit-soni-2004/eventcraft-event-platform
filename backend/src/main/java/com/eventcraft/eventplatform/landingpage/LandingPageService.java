package com.eventcraft.eventplatform.landingpage;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.common.service.SupabaseStorageService;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.*;

@Service
public class LandingPageService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"
    );
    private static final Set<String> ALLOWED_TEMPLATES = Set.of("modern", "immersive");

    private final LandingPageRepository landingPageRepository;
    private final EventService eventService;
    private final SupabaseStorageService storageService;

    public LandingPageService(
            LandingPageRepository landingPageRepository,
            EventService eventService,
            SupabaseStorageService storageService
    ) {
        this.landingPageRepository = landingPageRepository;
        this.eventService = eventService;
        this.storageService = storageService;
    }

    @Transactional
    public LandingPageDto getOwnedLandingPage(Long orgId, Long eventId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        LandingPage page = landingPageRepository.findByEventId(event.getId())
                .orElseGet(() -> createDefault(event));
        return toDto(page);
    }

    @Transactional(readOnly = true)
    public LandingPageDto getPublicLandingPage(Event event) {
        return landingPageRepository.findByEventId(event.getId())
                .map(this::toDto)
                .orElseGet(() -> defaultDto(event));
    }

    @Transactional
    public LandingPageDto updateLandingPage(Long orgId, Long eventId, LandingPageDto req) {
        Event event = eventService.getOwnedEvent(eventId, orgId);

        if (!ALLOWED_TEMPLATES.contains(req.template())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported template: " + req.template());
        }

        for (LandingPageDto.SectionDto section : req.sections()) {
            if (!ALLOWED_TYPES.contains(section.type())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid section type: " + section.type());
            }
        }

        LandingPage page = landingPageRepository.findByEventId(event.getId())
                .orElseGet(() -> {
                    LandingPage lp = new LandingPage();
                    lp.setEvent(event);
                    return lp;
                });

        page.setTemplate(req.template());
        Map<String, Object> themeMap = new LinkedHashMap<>();
        themeMap.put("primaryColor", req.theme().primaryColor());
        themeMap.put("backgroundColor", req.theme().backgroundColor());
        themeMap.put("fontFamily", req.theme().fontFamily());
        page.setTheme(themeMap);

        List<Map<String, Object>> sectionMaps = new ArrayList<>();
        for (LandingPageDto.SectionDto s : req.sections()) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", s.id());
            map.put("type", s.type());
            map.put("visible", s.visible());
            map.put("content", s.content());
            sectionMaps.add(map);
        }
        page.setSections(sectionMaps);
        page.setUpdatedAt(Instant.now());

        return toDto(landingPageRepository.save(page));
    }

    public String uploadSectionImage(Long orgId, Long eventId, MultipartFile file) {
        eventService.getOwnedEvent(eventId, orgId);
        return storageService.uploadImage(file, "landing-pages");
    }

    private LandingPage createDefault(Event event) {
        LandingPageDto def = defaultDto(event);
        LandingPage page = new LandingPage();
        page.setEvent(event);
        page.setTemplate(def.template());
        page.setTheme(Map.of(
                "primaryColor", def.theme().primaryColor(),
                "backgroundColor", def.theme().backgroundColor(),
                "fontFamily", def.theme().fontFamily()
        ));
        List<Map<String, Object>> sections = new ArrayList<>();
        for (LandingPageDto.SectionDto s : def.sections()) {
            sections.add(Map.of(
                    "id", s.id(),
                    "type", s.type(),
                    "visible", s.visible(),
                    "content", s.content()
            ));
        }
        page.setSections(sections);
        return landingPageRepository.save(page);
    }

    private LandingPageDto defaultDto(Event event) {
        var theme = new LandingPageDto.ThemeDto("#2563eb", "#ffffff", "Inter, sans-serif");
        List<LandingPageDto.SectionDto> sections = List.of(
                new LandingPageDto.SectionDto(
                        "sec-about",
                        "about",
                        true,
                        Map.of(
                                "heading", "About " + event.getName(),
                                "body", event.getDescription() != null
                                        ? event.getDescription()
                                        : "Join us for an inspiring gathering of builders, creators, and community members.",
                                "highlights", List.of("Free Admission", "Live Q&A", "Networking")
                        )
                ),
                new LandingPageDto.SectionDto(
                        "sec-venue",
                        "venue",
                        true,
                        Map.of(
                                "heading", "Venue & Logistics",
                                "address", event.getVenue() != null ? event.getVenue() : "Venue details coming soon",
                                "directions", ""
                        )
                ),
                new LandingPageDto.SectionDto(
                        "sec-contact",
                        "contact",
                        true,
                        Map.of(
                                "heading", "Questions?",
                                "email", event.getContactEmail() != null ? event.getContactEmail() : "",
                                "phone", event.getContactPhone() != null ? event.getContactPhone() : "",
                                "note", "Reach out to the organizing team anytime."
                        )
                )
        );
        return new LandingPageDto("modern", theme, sections, Instant.now());
    }

    @SuppressWarnings("unchecked")
    private LandingPageDto toDto(LandingPage page) {
        Map<String, Object> t = page.getTheme();
        var theme = new LandingPageDto.ThemeDto(
                String.valueOf(t.getOrDefault("primaryColor", "#2563eb")),
                String.valueOf(t.getOrDefault("backgroundColor", "#ffffff")),
                String.valueOf(t.getOrDefault("fontFamily", "Inter, sans-serif"))
        );

        List<LandingPageDto.SectionDto> sections = page.getSections().stream()
                .map(raw -> new LandingPageDto.SectionDto(
                        String.valueOf(raw.get("id")),
                        String.valueOf(raw.get("type")),
                        Boolean.parseBoolean(String.valueOf(raw.getOrDefault("visible", true))),
                        (Map<String, Object>) raw.getOrDefault("content", Map.of())
                ))
                .toList();

        return new LandingPageDto(page.getTemplate(), theme, sections, page.getUpdatedAt());
    }
}
