package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.formfield.FieldType;
import com.eventcraft.eventplatform.formfield.FormField;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.*;
import java.util.regex.Pattern;

@Component
public class DynamicFormValidator {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^[+]?[0-9\\s\\-().]{7,20}$");

    public void validate(List<FormField> fields, Map<String, Object> answers) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();

        for (FormField field : fields) {
            String key = String.valueOf(field.getId());
            Object raw = answers != null ? answers.get(key) : null;

            if (isMissing(field, raw)) {
                if (field.isRequired()) {
                    fieldErrors.put(key, field.getLabel() + " is required");
                }
                continue;
            }

            validateByType(field, key, raw, fieldErrors);
        }

        if (!fieldErrors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please fix the form errors", fieldErrors);
        }
    }

    private boolean isMissing(FormField field, Object raw) {
        if (raw == null) return true;
        if (raw instanceof String s) return s.isBlank();
        if (raw instanceof Collection<?> c) return c.isEmpty();
        if (field.getType() == FieldType.CHECKBOX && raw instanceof Boolean b) {
            return !b;
        }
        return false;
    }

    private void validateByType(
            FormField field,
            String key,
            Object raw,
            Map<String, String> fieldErrors
    ) {
        switch (field.getType()) {
            case EMAIL -> {
                String s = String.valueOf(raw).trim();
                if (!EMAIL_PATTERN.matcher(s).matches()) {
                    fieldErrors.put(key, "Enter a valid email address");
                }
            }
            case PHONE -> {
                String s = String.valueOf(raw).trim();
                if (!PHONE_PATTERN.matcher(s).matches()) {
                    fieldErrors.put(key, "Enter a valid phone number");
                }
            }
            case NUMBER -> {
                double num;
                try {
                    num = Double.parseDouble(String.valueOf(raw).trim());
                } catch (NumberFormatException e) {
                    fieldErrors.put(key, field.getLabel() + " must be a valid number");
                    return;
                }
                Map<String, Object> rules = field.getValidation();
                if (rules != null) {
                    Object minObj = rules.get("min");
                    Object maxObj = rules.get("max");
                    if (minObj != null && num < Double.parseDouble(String.valueOf(minObj))) {
                        fieldErrors.put(key, field.getLabel() + " must be at least " + minObj);
                    }
                    if (maxObj != null && num > Double.parseDouble(String.valueOf(maxObj))) {
                        fieldErrors.put(key, field.getLabel() + " must be at most " + maxObj);
                    }
                }
            }
            case DROPDOWN, RADIO -> {
                String val = String.valueOf(raw);
                List<String> opts = field.getOptions() != null ? field.getOptions() : List.of();
                if (!opts.contains(val)) {
                    fieldErrors.put(key, "Select a valid option");
                }
            }
            case CHECKBOX -> {
                List<String> opts = field.getOptions() != null ? field.getOptions() : List.of();
                if (!opts.isEmpty()) {
                    if (!(raw instanceof Collection<?> selected)) {
                        fieldErrors.put(key, "Select valid options");
                    } else {
                        for (Object item : selected) {
                            if (!opts.contains(String.valueOf(item))) {
                                fieldErrors.put(key, "Invalid option selected");
                                break;
                            }
                        }
                    }
                }
            }
            case DATE -> {
                try {
                    LocalDate.parse(String.valueOf(raw).trim());
                } catch (Exception e) {
                    fieldErrors.put(key, "Enter a valid date (YYYY-MM-DD)");
                }
            }
            case TEXT, TEXTAREA -> {
                // Any non-blank string is valid
            }
        }
    }
}
