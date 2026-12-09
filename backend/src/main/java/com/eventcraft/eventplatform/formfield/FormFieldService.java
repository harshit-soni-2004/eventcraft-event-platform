package com.eventcraft.eventplatform.formfield;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class FormFieldService {

    private final FormFieldRepository formFieldRepository;
    private final EventService eventService;

    public FormFieldService(FormFieldRepository formFieldRepository, EventService eventService) {
        this.formFieldRepository = formFieldRepository;
        this.eventService = eventService;
    }

    @Transactional(readOnly = true)
    public List<FormFieldDto> getOwnedFields(Long orgId, Long eventId) {
        Event event = eventService.getOwnedEvent(eventId, orgId);
        return formFieldRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId())
                .stream()
                .map(FormFieldDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FormFieldDto> getPublicFields(Long eventId) {
        return formFieldRepository.findByEventIdOrderBySortOrderAscIdAsc(eventId)
                .stream()
                .map(FormFieldDto::from)
                .toList();
    }

    @Transactional
    public List<FormFieldDto> saveFields(Long orgId, Long eventId, List<FormFieldDto> requests) {
        Event event = eventService.getOwnedEvent(eventId, orgId);

        List<FormField> existing = formFieldRepository.findByEventIdOrderBySortOrderAscIdAsc(event.getId());
        Map<Long, FormField> existingById = existing.stream()
                .collect(Collectors.toMap(FormField::getId, Function.identity()));

        Set<Long> retainedIds = new HashSet<>();
        List<FormField> toSave = new ArrayList<>();

        for (int i = 0; i < requests.size(); i++) {
            FormFieldDto dto = requests.get(i);
            validateFieldDefinition(dto);

            FormField entity;
            if (dto.id() != null && existingById.containsKey(dto.id())) {
                entity = existingById.get(dto.id());
                retainedIds.add(dto.id());
            } else {
                entity = new FormField();
                entity.setEvent(event);
            }

            entity.setLabel(dto.label().trim());
            entity.setType(dto.type());
            entity.setRequired(dto.required());
            entity.setOptions(dto.options() != null ? dto.options() : List.of());
            entity.setSortOrder(i);
            entity.setValidation(dto.validation() != null ? dto.validation() : Map.of());
            toSave.add(entity);
        }

        List<FormField> toDelete = existing.stream()
                .filter(f -> !retainedIds.contains(f.getId()))
                .toList();
        if (!toDelete.isEmpty()) {
            formFieldRepository.deleteAll(toDelete);
        }

        return formFieldRepository.saveAll(toSave).stream()
                .map(FormFieldDto::from)
                .toList();
    }

    private void validateFieldDefinition(FormFieldDto dto) {
        if ((dto.type() == FieldType.DROPDOWN || dto.type() == FieldType.RADIO)
                && (dto.options() == null || dto.options().isEmpty())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Field '" + dto.label() + "' requires at least one option"
            );
        }
    }
}
