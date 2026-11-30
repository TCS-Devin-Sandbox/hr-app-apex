package com.hrapp.common.security;

/**
 * Target roles (DISCOVERY 5.2 / 12.3). One role per user; ordered: ADMIN includes MANAGER
 * includes EMPLOYEE (see the RoleHierarchy bean in {@link SecurityConfig}).
 */
public enum Role {
    ADMIN,
    MANAGER,
    EMPLOYEE;

    public String authority() {
        return "ROLE_" + name();
    }

    /** True when this role is the given role or a higher one. */
    public boolean includes(Role other) {
        return ordinal() <= other.ordinal();
    }
}
