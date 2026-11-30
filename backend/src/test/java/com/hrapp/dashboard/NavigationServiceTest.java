package com.hrapp.dashboard;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.Role;
import com.hrapp.dashboard.MeDtos.Me;
import com.hrapp.dashboard.MeDtos.NavItem;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class NavigationServiceTest {

    private final NavigationService service = new NavigationService();

    private static List<String> labels(List<NavItem> items) {
        return items.stream().map(NavItem::label).toList();
    }

    private static NavItem entry(List<NavItem> items, String id) {
        return items.stream().filter(i -> i.id().equals(id)).findFirst().orElseThrow();
    }

    @Test
    void topLevelMenuFollowsTheApexListOrderForEveryRole() {
        for (Role role : Role.values()) {
            assertThat(labels(service.navigationFor(role)))
                    .containsExactly("Home", "Employees", "Departments", "Job Titles", "Requests");
        }
    }

    @Test
    void childrenOfTheHrEntriesAreVisibleToEveryRole() {
        List<NavItem> menu = service.navigationFor(Role.EMPLOYEE);
        assertThat(labels(entry(menu, "employees").children())).containsExactly("Hierarchy", "Quick Edit");
        assertThat(labels(entry(menu, "departments").children())).containsExactly("Locations");
        assertThat(labels(entry(menu, "jobs").children())).containsExactly("Charts");
        assertThat(entry(menu, "home").children()).isEmpty();
    }

    @Test
    void tasksNeedManagerAndWorkflowsNeedAdmin() {
        assertThat(labels(entry(service.navigationFor(Role.EMPLOYEE), "requests").children())).containsExactly("Calendar");
        assertThat(labels(entry(service.navigationFor(Role.MANAGER), "requests").children())).containsExactly("Calendar", "Tasks");
        assertThat(labels(entry(service.navigationFor(Role.ADMIN), "requests").children()))
                .containsExactly("Calendar", "Tasks", "Workflows");
    }

    @Test
    void entriesCarryRouteIconAndLegacyPage() {
        NavItem requests = entry(service.navigationFor(Role.ADMIN), "requests");
        assertThat(requests.path()).isEqualTo("/requests");
        assertThat(requests.icon()).isEqualTo("fa-clipboard-list");
        assertThat(requests.apexPage()).isEqualTo(15);
        assertThat(requests.activePaths()).containsExactly("/requests", "/requests/new", "/requests/:id");
        NavItem workflows = entry(requests.children(), "workflows");
        assertThat(workflows.path()).isEqualTo("/workflows");
        assertThat(workflows.apexPage()).isEqualTo(18);
        assertThat(workflows.requiredRole()).isEqualTo(Role.ADMIN);
    }

    @Test
    void employeePermissionsCoverHrDataAndRequestsOnly() {
        Map<String, Boolean> p = service.permissionsFor(Role.EMPLOYEE);
        assertThat(p).containsEntry("employees.edit", true).containsEntry("departments.edit", true)
                .containsEntry("locations.edit", true).containsEntry("requests.edit", true)
                .containsEntry("calendar.view", true).containsEntry("tasks.page", true)
                .containsEntry("tasks.menu", false).containsEntry("tasks.view", false).containsEntry("tasks.act", false)
                .containsEntry("workflows.menu", false).containsEntry("workflows.view", false);
    }

    @Test
    void managerMayActOnTasksButNotAdministerThem() {
        Map<String, Boolean> p = service.permissionsFor(Role.MANAGER);
        assertThat(p).containsEntry("tasks.menu", true).containsEntry("tasks.view", true).containsEntry("tasks.act", true)
                .containsEntry("tasks.delegateOwn", true).containsEntry("tasks.delegateAny", false)
                .containsEntry("tasks.administer", false).containsEntry("workflows.menu", false)
                .containsEntry("workflows.view", false).containsEntry("workflows.administer", false);
    }

    @Test
    void adminHoldsEveryPermission() {
        assertThat(service.permissionsFor(Role.ADMIN).values()).isNotEmpty().allMatch(Boolean::booleanValue);
        assertThat(service.permissionsFor(Role.ADMIN).keySet()).isEqualTo(NavigationService.PERMISSIONS.keySet());
    }

    @Test
    void describeReturnsIdentityIncludedRolesAndNoLinkedEmployee() {
        Me me = service.describe(new AuthenticatedUser(2L, "ALICE", Role.MANAGER));
        assertThat(me.userId()).isEqualTo(2L);
        assertThat(me.username()).isEqualTo("ALICE");
        assertThat(me.role()).isEqualTo(Role.MANAGER);
        assertThat(me.roles()).containsExactly(Role.MANAGER, Role.EMPLOYEE);
        assertThat(me.employee()).isNull();
        assertThat(me.navigation()).isEqualTo(service.navigationFor(Role.MANAGER));
        assertThat(me.permissions()).isEqualTo(service.permissionsFor(Role.MANAGER));
    }
}
