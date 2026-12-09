package com.eventcraft.eventplatform.auth;

import com.eventcraft.eventplatform.common.api.ApiException;
import com.eventcraft.eventplatform.common.service.CloudinaryService;
import com.eventcraft.eventplatform.organization.Organization;
import com.eventcraft.eventplatform.organization.OrganizationDto;
import com.eventcraft.eventplatform.organization.OrganizationRepository;
import com.eventcraft.eventplatform.organization.Role;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Service
public class AuthService {

    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CloudinaryService cloudinaryService;

    public AuthService(
            OrganizationRepository organizationRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            CloudinaryService cloudinaryService
    ) {
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.cloudinaryService = cloudinaryService;
    }

    public record AuthResult(OrganizationDto organization, String token) {}

    @Transactional
    public AuthResult signup(SignupRequest request, MultipartFile logo) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (organizationRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists",
                    Map.of("email", "Email is already registered")
            );
        }

        Organization org = new Organization();
        org.setName(request.name().trim());
        org.setEmail(normalizedEmail);
        org.setPhone(request.phone() != null ? request.phone().trim() : null);
        org.setPasswordHash(passwordEncoder.encode(request.password()));
        org.setDescription(request.description() != null ? request.description().trim() : null);
        org.setActive(true);
        org.setRole(Role.ORG);

        if (logo != null && !logo.isEmpty()) {
            org.setLogoUrl(cloudinaryService.uploadImage(logo, "logos"));
        }

        Organization saved = organizationRepository.save(org);
        String token = jwtService.generateToken(saved);
        return new AuthResult(OrganizationDto.from(saved), token);
    }

    @Transactional(readOnly = true)
    public AuthResult login(LoginRequest request) {
        Organization org = organizationRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), org.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (!org.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Organization account is inactive");
        }

        String token = jwtService.generateToken(org);
        return new AuthResult(OrganizationDto.from(org), token);
    }

    @Transactional(readOnly = true)
    public OrganizationDto getCurrentOrg(Long orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Not authenticated"));
        if (!org.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Organization account is inactive");
        }
        return OrganizationDto.from(org);
    }
}
