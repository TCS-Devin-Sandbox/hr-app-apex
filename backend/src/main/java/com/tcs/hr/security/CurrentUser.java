package com.tcs.hr.security;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/**
 * Access to the logged-in user from services. In controllers prefer the method parameter
 * {@code @AuthenticationPrincipal AuthenticatedUser user}.
 */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static Optional<AuthenticatedUser> find() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthenticatedUser user) {
            return Optional.of(user);
        }
        return Optional.empty();
    }

    public static AuthenticatedUser require() {
        // ASSUMPTION: A31
        return find().orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Not authenticated"));
    }

    public static String username() {
        return require().username();
    }

    public static boolean hasRole(Role role) {
        return find().map(u -> u.role().includes(role)).orElse(false);
    }
}
