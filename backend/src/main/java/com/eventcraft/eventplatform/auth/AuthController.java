package com.eventcraft.eventplatform.auth;

import com.eventcraft.eventplatform.organization.OrganizationDto;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final String cookieName;

    public AuthController(
            AuthService authService,
            JwtService jwtService,
            @Value("${app.jwt.cookie-name:auth_token}") String cookieName
    ) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.cookieName = cookieName;
    }

    @PostMapping(value = "/signup", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public OrganizationDto signup(
            @Valid @ModelAttribute SignupRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logo,
            HttpServletResponse response
    ) {
        AuthService.AuthResult result = authService.signup(request, logo);
        setAuthCookie(response, result.token(), jwtService.getExpirationSeconds());
        return result.organization();
    }

    @PostMapping("/login")
    public OrganizationDto login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthResult result = authService.login(request);
        setAuthCookie(response, result.token(), jwtService.getExpirationSeconds());
        return result.organization();
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletResponse response) {
        setAuthCookie(response, "", 0);
    }

    @GetMapping("/me")
    public OrganizationDto me(@AuthenticationPrincipal AuthenticatedOrg principal) {
        return authService.getCurrentOrg(principal.id());
    }

    private void setAuthCookie(HttpServletResponse response, String token, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, token)
                .httpOnly(true)
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
