package com.tcs.hr.controller;

import com.tcs.hr.dto.LoginRequest;
import com.tcs.hr.dto.LoginResponse;
import com.tcs.hr.dto.UserInfo;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Log in with user name and password (page 9999); returns a signed JWT")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // APEX: f101 Navigation Bar session user, export/f101/readable/application/shared_components/lists.yaml:351.
    @GetMapping("/me")
    @Operation(summary = "Current user and role")
    public UserInfo me(@AuthenticationPrincipal AuthenticatedUser user) {
        return UserInfo.of(user);
    }
}
