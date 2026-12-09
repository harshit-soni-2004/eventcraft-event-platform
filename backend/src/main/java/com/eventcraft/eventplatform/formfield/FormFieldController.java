package com.eventcraft.eventplatform.formfield;

import com.eventcraft.eventplatform.auth.AuthenticatedOrg;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/form-fields")
public class FormFieldController {

    private final FormFieldService formFieldService;

    public FormFieldController(FormFieldService formFieldService) {
        this.formFieldService = formFieldService;
    }

    @GetMapping
    public List<FormFieldDto> list(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId
    ) {
        return formFieldService.getOwnedFields(principal.id(), eventId);
    }

    @PutMapping
    public List<FormFieldDto> saveAll(
            @AuthenticationPrincipal AuthenticatedOrg principal,
            @PathVariable Long eventId,
            @Valid @RequestBody List<FormFieldDto> fields
    ) {
        return formFieldService.saveFields(principal.id(), eventId, fields);
    }
}
