package com.eventcraft.eventplatform.landingpage;

import com.eventcraft.eventplatform.auth.AuthenticatedOrg;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/events/{eventId}/landing-page")
public class LandingPageController {

    private final LandingPageService landingPageService;

    public LandingPageController(LandingPageService landingPageService) {
        this.landingPageService = landingPageService;
    }

    @GetMapping
    public LandingPageDto get(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId
    ) {
        return landingPageService.getOwnedLandingPage(principal.id(), eventId);
    }

    @PutMapping
    public LandingPageDto update(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @Valid @RequestBody LandingPageDto request
    ) {
        return landingPageService.updateLandingPage(principal.id(), eventId, request);
    }

    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadImage(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @RequestPart("file") MultipartFile file
    ) {
        String url = landingPageService.uploadSectionImage(principal.id(), eventId, file);
        return Map.of("url", url != null ? url : "");
    }
}
