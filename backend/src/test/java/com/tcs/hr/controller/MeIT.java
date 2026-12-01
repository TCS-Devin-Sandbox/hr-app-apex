package com.tcs.hr.controller;

import com.tcs.hr.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class MeIT extends AbstractIntegrationTest {

    @Test
    void withoutTokenIs401() throws Exception {
        mockMvc.perform(get("/api/me")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
        mockMvc.perform(get("/api/me").with(bearer("not-a-token"))).andExpect(status().isUnauthorized());
    }

    @Test
    void employeeSeesNeitherTasksNorWorkflows() throws Exception {
        mockMvc.perform(get("/api/me").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").isNumber())
                .andExpect(jsonPath("$.username").value("EMPLOYEE"))
                .andExpect(jsonPath("$.role").value("EMPLOYEE"))
                .andExpect(jsonPath("$.roles", contains("EMPLOYEE")))
                .andExpect(jsonPath("$.employee").value(nullValue()))
                .andExpect(jsonPath("$.navigation[*].label",
                        contains("Home", "Employees", "Departments", "Job Titles", "Requests")))
                .andExpect(jsonPath("$.navigation[1].children[*].label", contains("Hierarchy", "Quick Edit")))
                .andExpect(jsonPath("$.navigation[4].children[*].label", contains("Calendar")))
                .andExpect(jsonPath("$.navigation[4].children[0].path").value("/requests/calendar"))
                .andExpect(jsonPath("$.permissions['requests.edit']").value(true))
                .andExpect(jsonPath("$.permissions['tasks.menu']").value(false))
                .andExpect(jsonPath("$.permissions['workflows.view']").value(false));
    }

    @Test
    void managerSeesTasks() throws Exception {
        mockMvc.perform(get("/api/me").with(asUser(MANAGER_USER_2)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("HR_DEV"))
                .andExpect(jsonPath("$.roles", contains("MANAGER", "EMPLOYEE")))
                .andExpect(jsonPath("$.navigation[4].children[*].label", contains("Calendar", "Tasks")))
                .andExpect(jsonPath("$.permissions['tasks.act']").value(true))
                .andExpect(jsonPath("$.permissions['tasks.administer']").value(false))
                .andExpect(jsonPath("$.permissions['workflows.menu']").value(false));
    }

    @Test
    void adminSeesTasksAndWorkflows() throws Exception {
        String token = login(ADMIN_USER, ADMIN_PASSWORD);
        mockMvc.perform(get("/api/me").with(bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("HR_ADMIN"))
                .andExpect(jsonPath("$.roles", contains("ADMIN", "MANAGER", "EMPLOYEE")))
                .andExpect(jsonPath("$.navigation[4].children[*].label", contains("Calendar", "Tasks", "Workflows")))
                .andExpect(jsonPath("$.navigation[4].children[2].requiredRole").value("ADMIN"))
                .andExpect(jsonPath("$.permissions['tasks.administer']").value(true))
                .andExpect(jsonPath("$.permissions['workflows.administer']").value(true));
    }
}
