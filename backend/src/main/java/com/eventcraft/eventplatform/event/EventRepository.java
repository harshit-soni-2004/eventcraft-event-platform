package com.eventcraft.eventplatform.event;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByOrgIdOrderByEventDateDescCreatedAtDesc(Long orgId);
    Optional<Event> findByIdAndOrgId(Long id, Long orgId);
    Optional<Event> findBySlug(String slug);
    boolean existsBySlug(String slug);
    long countByOrgId(Long orgId);
    long countByOrgIdAndStatus(Long orgId, EventStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Event e WHERE e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") Long id);
}
