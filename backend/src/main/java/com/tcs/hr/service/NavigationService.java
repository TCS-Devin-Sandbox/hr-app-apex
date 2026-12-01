package com.tcs.hr.service;

import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.security.Role;
import com.tcs.hr.dto.MeDtos.Me;
import com.tcs.hr.dto.MeDtos.NavItem;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Navigation menu of {@code lists.yaml} and the permission matrix of DISCOVERY 5.3 as data for
 * the frontend. The API enforces the same rules; this descriptor only drives what the UI shows.
 */
// APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
// APEX: f101 Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:351.
// APEX: f101 Admin Auth Scheme, export/f101/readable/application/shared_components/authorizations.yaml:2.
@Service
public class NavigationService {

    /** Permission key to the lowest role that holds it (DISCOVERY 5.3; S2, S4, S5, S6). */
    static final Map<String, Role> PERMISSIONS = permissions();

    /** The static navigation menu in list order (f101, the superset). */
    static final List<NavItem> MENU = List.of(
            item("home", "Home", "fa-home", "/", 1, List.of("/"), Role.EMPLOYEE),
            item("employees", "Employees", "fa-users", "/employees", 2,
                    List.of("/employees", "/employees/new", "/employees/:id/edit"), Role.EMPLOYEE,
                    item("hierarchy", "Hierarchy", "fa-tree-org", "/employees/hierarchy", 4,
                            List.of("/employees/hierarchy"), Role.EMPLOYEE),
                    item("quick-edit", "Quick Edit", "fa-user-wrench", "/employees/quick-edit", 22,
                            List.of("/employees/quick-edit"), Role.EMPLOYEE)),
            item("departments", "Departments", "fa-building-o", "/departments", 6, List.of("/departments"), Role.EMPLOYEE,
                    item("locations", "Locations", "fa-map-marker-o", "/locations", 11, List.of("/locations"), Role.EMPLOYEE)),
            item("jobs", "Job Titles", "fa-suitcase", "/jobs", 8, List.of("/jobs"), Role.EMPLOYEE,
                    item("charts", "Charts", "fa-combo-chart", "/jobs/charts", 9, List.of("/jobs/charts"), Role.EMPLOYEE)),
            item("requests", "Requests", "fa-clipboard-list", "/requests", 15,
                    List.of("/requests", "/requests/new", "/requests/:id"), Role.EMPLOYEE,
                    item("calendar", "Calendar", "fa-calendar-user", "/requests/calendar", 17,
                            List.of("/requests/calendar"), Role.EMPLOYEE),
                    item("tasks", "Tasks", "fa-tasks", "/tasks", 21, List.of("/tasks"), Role.MANAGER),
                    item("workflows", "Workflows", "fa-workflow", "/workflows", 18, List.of("/workflows"), Role.ADMIN)));

    // APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
    // APEX: f101 Navigation Bar, export/f101/readable/application/shared_components/lists.yaml:351.
    public Me describe(AuthenticatedUser user) {
        List<Role> effective = Arrays.stream(Role.values()).filter(r -> user.role().includes(r)).toList();
        return new Me(user.userId(), user.username(), user.role(), effective, null,
                navigationFor(user.role()), permissionsFor(user.role()));
    }

    /** Menu entries the role may see; a hidden parent hides its children. */
    // APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
    public List<NavItem> navigationFor(Role role) {
        return filter(MENU, role);
    }

    // APEX: f101 Admin Auth Scheme, export/f101/readable/application/shared_components/authorizations.yaml:2.
    public Map<String, Boolean> permissionsFor(Role role) {
        Map<String, Boolean> granted = new LinkedHashMap<>();
        PERMISSIONS.forEach((key, required) -> granted.put(key, role.includes(required)));
        return granted;
    }

    // APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
    private static List<NavItem> filter(List<NavItem> items, Role role) {
        return items.stream()
                .filter(i -> role.includes(i.requiredRole()))
                .map(i -> new NavItem(i.id(), i.label(), i.icon(), i.path(), i.apexPage(), i.activePaths(),
                        i.requiredRole(), filter(i.children(), role)))
                .toList();
    }

    // APEX: f101 Navigation Menu, export/f101/readable/application/shared_components/lists.yaml:2.
    private static NavItem item(String id, String label, String icon, String path, int apexPage, List<String> activePaths,
                                Role requiredRole, NavItem... children) {
        return new NavItem(id, label, icon, path, apexPage, activePaths, requiredRole, List.of(children));
    }

    // APEX: f101 Admin Auth Scheme, export/f101/readable/application/shared_components/authorizations.yaml:2.
    private static Map<String, Role> permissions() {
        Map<String, Role> p = new LinkedHashMap<>();
        // HR data and requests: read and write for every logged-in user, as in the legacy app (S2)
        p.put("dashboard.view", Role.EMPLOYEE);
        p.put("employees.view", Role.EMPLOYEE);
        p.put("employees.edit", Role.EMPLOYEE);
        p.put("departments.view", Role.EMPLOYEE);
        p.put("departments.edit", Role.EMPLOYEE);
        p.put("locations.view", Role.EMPLOYEE);
        p.put("locations.edit", Role.EMPLOYEE);
        p.put("jobs.view", Role.EMPLOYEE);
        p.put("requests.view", Role.EMPLOYEE);
        p.put("requests.edit", Role.EMPLOYEE);
        p.put("calendar.view", Role.EMPLOYEE);
        // /tasks opens for every role (S6); rows, details and actions need an approver
        p.put("tasks.page", Role.EMPLOYEE);
        p.put("tasks.menu", Role.MANAGER);
        p.put("tasks.view", Role.MANAGER);
        p.put("tasks.act", Role.MANAGER);
        p.put("tasks.delegateOwn", Role.MANAGER);
        p.put("tasks.delegateAny", Role.ADMIN);
        p.put("tasks.administer", Role.ADMIN);
        p.put("workflows.menu", Role.ADMIN);
        p.put("workflows.view", Role.ADMIN);
        p.put("workflows.administer", Role.ADMIN);
        return java.util.Collections.unmodifiableMap(p);
    }
}
