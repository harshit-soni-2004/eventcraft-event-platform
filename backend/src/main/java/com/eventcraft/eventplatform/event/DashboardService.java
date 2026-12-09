package com.eventcraft.eventplatform.event;

import com.eventcraft.eventplatform.registration.Registration;
import com.eventcraft.eventplatform.registration.RegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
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

        Map<LocalDate, Long> countsByDay = new LinkedHashMap<>();
        for (int i = 29; i >= 0; i--) {
            countsByDay.put(today.minusDays(i), 0L);
        }
        Instant since = Instant.now().minus(30, ChronoUnit.DAYS);
        for (Registration r : registrationRepository.findByEventOrgIdAndCreatedAtAfterOrderByCreatedAtAsc(orgId, since)) {
            LocalDate d = r.getCreatedAt().atOffset(ZoneOffset.UTC).toLocalDate();
            countsByDay.computeIfPresent(d, (k, v) -> v + 1);
        }
        List<DashboardResponse.DailyRegistrationPoint> daily = new ArrayList<>();
        countsByDay.forEach((date, count) -> daily.add(new DashboardResponse.DailyRegistrationPoint(date, count)));

        return new DashboardResponse(
                totalEvents,
                activeEvents,
                totalRegistrations,
                upcoming,
                past,
                recent,
                daily
        );
    }
}
