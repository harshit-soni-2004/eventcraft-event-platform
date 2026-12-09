package com.eventcraft.eventplatform.auth;

import com.eventcraft.eventplatform.organization.Organization;
import com.eventcraft.eventplatform.organization.OrganizationRepository;
import com.eventcraft.eventplatform.organization.Role;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("dev")
public class DevDataSeeder implements CommandLineRunner {

    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(OrganizationRepository organizationRepository, PasswordEncoder passwordEncoder) {
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedIfMissing(
                "Acme Events",
                "org@eventcraft.dev",
                "+1-555-0100",
                "Password123!",
                "Demo organization for local development and testing.",
                Role.ORG
        );
        seedIfMissing(
                "Platform Admin",
                "admin@eventcraft.dev",
                "+1-555-0199",
                "Admin123!",
                "Platform administrator account.",
                Role.ADMIN
        );
    }

    private void seedIfMissing(
            String name,
            String email,
            String phone,
            String rawPassword,
            String description,
            Role role
    ) {
        if (organizationRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        Organization org = new Organization();
        org.setName(name);
        org.setEmail(email);
        org.setPhone(phone);
        org.setPasswordHash(passwordEncoder.encode(rawPassword));
        org.setDescription(description);
        org.setActive(true);
        org.setRole(role);
        organizationRepository.save(org);
    }
}
