package com.tcs.hr.dto;

import com.tcs.hr.security.Role;
import com.tcs.hr.service.NavigationService;

import java.util.List;
import java.util.Map;

/** Response records of {@code GET /api/me}. */
// APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
// APEX: f101 Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:351.
public final class MeDtos {

    private MeDtos() {
    }

    /**
     * @param role        the single role stored for the user
     * @param roles       the role and every role it includes
     * @param employee    employee linked to the login; always null, the legacy app has no such link (DISCOVERY S8)
     * @param navigation  side menu entries the role may see, as a tree
     * @param permissions permission key to granted flag, see {@link NavigationService}
     */
    public record Me(Long userId, String username, Role role, List<Role> roles, LinkedEmployee employee,
                     List<NavItem> navigation, Map<String, Boolean> permissions) {
    }

    public record LinkedEmployee(Integer employeeId, String firstName, String lastName) {
    }

    /**
     * @param path         React route (DISCOVERY 12.5)
     * @param apexPage     legacy page number
     * @param activePaths  routes for which the entry is highlighted ("current for pages" of the APEX list)
     * @param requiredRole lowest role that sees the entry
     */
    public record NavItem(String id, String label, String icon, String path, int apexPage, List<String> activePaths,
                          Role requiredRole, List<NavItem> children) {
    }
}
