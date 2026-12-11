package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.event.Event;
import com.eventcraft.eventplatform.event.EventMode;
import com.eventcraft.eventplatform.event.EventRepository;
import com.eventcraft.eventplatform.event.EventStatus;
import com.eventcraft.eventplatform.organization.Organization;
import com.eventcraft.eventplatform.organization.OrganizationRepository;
import com.eventcraft.eventplatform.organization.Role;
import com.eventcraft.eventplatform.ticket.TicketCategory;
import com.eventcraft.eventplatform.ticket.TicketCategoryRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class ConcurrencyRegistrationTest {

    @Autowired
    private PublicRegistrationService publicRegistrationService;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private TicketCategoryRepository ticketCategoryRepository;

    @Autowired
    private RegistrationRepository registrationRepository;

    @Test
    void tenParallelRegistrationsForThreeSeats_onlyThreeSucceed() throws InterruptedException {
        String uid = UUID.randomUUID().toString().substring(0, 8);

        Organization org = new Organization();
        org.setName("Test Org " + uid);
        org.setEmail("conc-" + uid + "@test.local");
        org.setPasswordHash("unused");
        org.setActive(true);
        org.setRole(Role.ORG);
        org = organizationRepository.save(org);

        Event event = new Event();
        event.setOrg(org);
        event.setName("Concurrency Test " + uid);
        event.setSlug("conc-test-" + uid);
        event.setEventDate(LocalDate.now().plusDays(14));
        event.setMode(EventMode.ONLINE);
        event.setStatus(EventStatus.PUBLISHED);
        event.setMaxRegistrations(3);
        event = eventRepository.save(event);

        TicketCategory category = new TicketCategory();
        category.setEvent(event);
        category.setName("Limited");
        category.setQuantity(3);
        category.setSortOrder(0);
        category = ticketCategoryRepository.save(category);

        final String slug = event.getSlug();
        final Long categoryId = category.getId();

        int threads = 10;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(threads);

        AtomicInteger successes = new AtomicInteger();
        AtomicInteger conflicts = new AtomicInteger();

        try {
            for (int i = 0; i < threads; i++) {
                final int idx = i;
                pool.submit(() -> {
                    ready.countDown();
                    try {
                        start.await();
                        publicRegistrationService.register(
                                slug,
                                new PublicRegistrationRequest(
                                        categoryId,
                                        "runner-" + idx + "-" + uid + "@test.local",
                                        Map.of()
                                )
                        );
                        successes.incrementAndGet();
                    } catch (ApiException ex) {
                        if (ex.getStatus() == HttpStatus.CONFLICT) {
                            conflicts.incrementAndGet();
                        }
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    } finally {
                        done.countDown();
                    }
                });
            }

            assertTrue(ready.await(10, TimeUnit.SECONDS));
            start.countDown();
            assertTrue(done.await(30, TimeUnit.SECONDS));

            assertEquals(3, successes.get(), "Exactly 3 registrations should succeed for 3 seats");
            assertEquals(7, conflicts.get(), "Remaining 7 registrations should fail with 409 CONFLICT");
        } finally {
            pool.shutdownNow();
            registrationRepository.deleteAll(registrationRepository.findByEventIdOrderByCreatedAtDesc(event.getId()));
            ticketCategoryRepository.delete(category);
            eventRepository.delete(event);
            organizationRepository.delete(org);
        }
    }
}
