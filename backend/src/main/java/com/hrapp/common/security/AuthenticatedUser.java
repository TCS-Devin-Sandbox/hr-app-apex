package com.hrapp.common.security;

import java.security.Principal;

/** Principal of an authenticated request. username is upper case, as stored in app_users. */
public record AuthenticatedUser(Long userId, String username, Role role) implements Principal {

    @Override
    public String getName() {
        return username;
    }
}
