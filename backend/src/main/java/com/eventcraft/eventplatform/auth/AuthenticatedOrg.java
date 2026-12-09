package com.eventcraft.eventplatform.auth;

import com.eventcraft.eventplatform.organization.Role;

public record AuthenticatedOrg(
        Long id,
        String email,
        Role role
) {
}
