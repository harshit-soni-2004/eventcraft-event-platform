package com.eventcraft.eventplatform.landingpage;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public record LandingPageDto(
        @NotBlank(message = "Template is required")
        String template,

        @NotNull(message = "Theme is required")
        @Valid
        ThemeDto theme,

        @NotNull(message = "Sections list is required")
        @Valid
        List<SectionDto> sections,

        Instant updatedAt
) {
    public record ThemeDto(
            @NotBlank(message = "Primary color is required")
            String primaryColor,
            @NotBlank(message = "Background color is required")
            String backgroundColor,
            @NotBlank(message = "Font family is required")
            String fontFamily
    ) {}

    public record SectionDto(
            @NotBlank(message = "Section id is required")
            String id,
            @NotBlank(message = "Section type is required")
            String type,
            boolean visible,
            @NotNull(message = "Section content is required")
            Map<String, Object> content
    ) {}
}
