package com.eventcraft.eventplatform.registration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;
    private final String mailUsername;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.mail.from:noreply@eventplatform.local}") String fromAddress,
            @Value("${spring.mail.username:}") String mailUsername
    ) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
        this.mailUsername = mailUsername;
    }

    @Async
    public void sendRegistrationConfirmation(
            String toEmail,
            String eventName,
            String registrationCode,
            String ticketCategoryName,
            String eventDate,
            String venue
    ) {
        if (mailUsername == null || mailUsername.isBlank()) {
            log.info("SMTP not configured; skipping confirmation email to {} (code {})", toEmail, registrationCode);
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(toEmail);
            msg.setSubject("Registration Confirmed: " + eventName + " (" + registrationCode + ")");
            msg.setText(String.format(
                    "You are registered for %s!%n%n" +
                    "Registration Code: %s%n" +
                    "Ticket Category: %s%n" +
                    "Date: %s%n" +
                    "Venue: %s%n%n" +
                    "Keep your registration code handy for check-in.",
                    eventName,
                    registrationCode,
                    ticketCategoryName,
                    eventDate,
                    venue != null ? venue : "TBD"
            ));
            mailSender.send(msg);
        } catch (Exception ex) {
            log.warn("Failed to send confirmation email to {}: {}", toEmail, ex.getMessage());
        }
    }
}
