package com.eventcraft.eventplatform.event;

import com.eventcraft.eventplatform.registration.RegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;

    public DashboardService(
            EventRepository eventRepository,
            RegistrationRepository registrationRepository
    ) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(Long orgId) {
        long totalEvents = eventRepository.countByOrgId(orgId);
        long activeEvents = eventRepository.countByOrgIdAndStatus(orgId, EventStatus.PUBLISHED);
        long totalRegistrations = registrationRepository.countByEventOrgId(orgId);

        List<EventResponse> allEvents = eventRepository
                .findByOrgIdOrderByEventDateDescCreatedAtDesc(orgId)
                .stream()
                .map(e -> EventResponse.from(e, registrationRepository.countByEventId(e.getId())))
                .toList();

        LocalDate today = LocalDate.now();
        List<EventResponse> upcoming = allEvents.stream()
                .filter(e -> !e.eventDate().isBefore(today) && e.status() != EventStatus.CANCELLED)
                .toList();
        List<EventResponse> past = allEvents.stream()
                .filter(e -> e.eventDate().isBefore(today))
                .toList();

        List<DashboardResponse.RecentRegistrationDto> recent = registrationRepository
                .findTop10ByEventOrgIdOrderByCreatedAtDesc(orgId)
                .stream()
                .map(r -> new DashboardResponse.RecentRegistrationDto(
                        r.getId(),
                        r.getRegistrationCode(),
                        r.getEmail(),
                        r.getEvent().getId(),
                        r.getEvent().getName(),
                        r.getTicketCategory().getName(),
                        r.getCreatedAt()
                ))
                .toList();

        return new DashboardResponse(
                totalEvents,
                activeEvents,
                totalRegistrations,
                upcoming,
                past,
                recent
        );
    }
}
