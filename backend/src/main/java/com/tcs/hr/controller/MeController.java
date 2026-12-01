package com.tcs.hr.controller;

import com.tcs.hr.dto.MeDtos.Me;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.service.NavigationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
// APEX: f101 Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:351.
@RestController
@RequestMapping("/api/me")
@Tag(name = "Me")
public class MeController {

    private final NavigationService navigationService;

    public MeController(NavigationService navigationService) {
        this.navigationService = navigationService;
    }

    // APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
    // APEX: f101 Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:351.
    @GetMapping
    @Operation(summary = "Current user, roles, linked employee, navigation menu and permission flags")
    public Me me(@AuthenticationPrincipal AuthenticatedUser user) {
        return navigationService.describe(user);
    }
}
