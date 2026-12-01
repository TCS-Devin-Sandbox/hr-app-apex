package com.tcs.hr.security;

/**
 * Target roles (DISCOVERY 5.2 / 12.3). One role per user; ordered: ADMIN includes MANAGER
 * includes EMPLOYEE (see the RoleHierarchy bean in {@link SecurityConfig}).
 */
// APEX: f101 Admin Auth Scheme, export/f101/readable/application/shared_components/authorizations.yaml:2.
// APEX: f101 User Auth Scheme, export/f101/readable/application/shared_components/authorizations.yaml:20.
// APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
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
