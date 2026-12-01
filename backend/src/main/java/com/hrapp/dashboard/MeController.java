package com.hrapp.dashboard;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.dashboard.MeDtos.Me;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
// APEX: export/f101/readable/application/shared_components/lists.yaml:1
@RequestMapping("/api/me")
@Tag(name = "Me")
public class MeController {

    private final NavigationService navigationService;

    public MeController(NavigationService navigationService) {
        this.navigationService = navigationService;
    }

    @GetMapping
    @Operation(summary = "Current user, roles, linked employee, navigation menu and permission flags")
    public Me me(@AuthenticationPrincipal AuthenticatedUser user) {
        return navigationService.describe(user);
    }
}
