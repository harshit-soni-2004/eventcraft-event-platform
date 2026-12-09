package com.eventcraft.eventplatform.formfield;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FormFieldRepository extends JpaRepository<FormField, Long> {
    List<FormField> findByEventIdOrderBySortOrderAscIdAsc(Long eventId);
}
