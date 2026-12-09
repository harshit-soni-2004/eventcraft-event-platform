package com.eventcraft.eventplatform.organization;

import java.time.Instant;

public record OrganizationDto(
        Long id,
        String name,
        String email,
        String phone,
        String logoUrl,
        String description,
        boolean active,
        Role role,
        Instant createdAt
) {
    public static OrganizationDto from(Organization org) {
        return new OrganizationDto(
                org.getId(),
                org.getName(),
                org.getEmail(),
                org.getPhone(),
                org.getLogoUrl(),
                org.getDescription(),
                org.isActive(),
                org.getRole(),
                org.getCreatedAt()
        );
    }
}
