package com.eventcraft.eventplatform.registration;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    long countByEventOrgId(Long orgId);
    long countByEventId(Long eventId);
    long countByTicketCategoryId(Long ticketCategoryId);
    boolean existsByEventIdAndEmailIgnoreCase(Long eventId, String email);
    List<Registration> findTop10ByEventOrgIdOrderByCreatedAtDesc(Long orgId);
    List<Registration> findByEventOrgIdAndCreatedAtAfterOrderByCreatedAtAsc(Long orgId, Instant since);
    List<Registration> findByEventIdOrderByCreatedAtDesc(Long eventId);
}
