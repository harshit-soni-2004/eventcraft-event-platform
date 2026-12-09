package com.eventcraft.eventplatform.registration;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/events")
public class PublicEventController {

    private final PublicRegistrationService publicRegistrationService;

    public PublicEventController(PublicRegistrationService publicRegistrationService) {
        this.publicRegistrationService = publicRegistrationService;
    }

    @GetMapping("/{slug}")
    public PublicEventResponse getBySlug(@PathVariable String slug) {
        return publicRegistrationService.getPublicEvent(slug);
    }

    @PostMapping("/{slug}/register")
    @ResponseStatus(HttpStatus.CREATED)
    public PublicRegistrationResponse register(
            @PathVariable String slug,
            @Valid @RequestBody PublicRegistrationRequest request
    ) {
        return publicRegistrationService.register(slug, request);
    }
}
