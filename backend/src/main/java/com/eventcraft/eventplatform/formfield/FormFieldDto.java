package com.eventcraft.eventplatform.formfield;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

public record FormFieldDto(
        Long id,

        @NotBlank(message = "Field label is required")
        @Size(max = 200, message = "Field label must be under 200 characters")
        String label,

        @NotNull(message = "Field type is required")
        FieldType type,

        boolean required,
        List<String> options,
        int sortOrder,
        Map<String, Object> validation
) {
    public static FormFieldDto from(FormField ff) {
        return new FormFieldDto(
                ff.getId(),
                ff.getLabel(),
                ff.getType(),
                ff.isRequired(),
                ff.getOptions() != null ? ff.getOptions() : List.of(),
                ff.getSortOrder(),
                ff.getValidation() != null ? ff.getValidation() : Map.of()
        );
    }
}
