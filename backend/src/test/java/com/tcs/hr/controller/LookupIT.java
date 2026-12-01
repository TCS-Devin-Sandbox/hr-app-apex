package com.tcs.hr.controller;

import com.tcs.hr.security.Role;
import com.tcs.hr.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class LookupIT extends AbstractIntegrationTest {

    @ParameterizedTest
    @EnumSource(Role.class)
    void everyRoleReadsEveryListOfValues(Role role) throws Exception {
        mockMvc.perform(get("/api/lovs").with(as(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", contains("managers", "employees", "departments", "jobs", "locations",
                        "countries", "request-reasons", "task-priorities", "task-states", "workflow-states")));
        for (String name : new String[] {"managers", "employees", "departments", "jobs", "locations", "countries",
                "request-reasons", "task-priorities", "task-states", "workflow-states"}) {
            mockMvc.perform(get("/api/lovs/" + name).with(as(role)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].value").exists())
                    .andExpect(jsonPath("$[0].label").isString());
        }
    }

    @Test
    void tableLovsAreSortedByDisplayValue() throws Exception {
        // every employee is offered as manager, not only those who manage
        mockMvc.perform(get("/api/lovs/managers").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(107)))
                .andExpect(jsonPath("$[0].label").value("Adam Fripp"))
                .andExpect(jsonPath("$[0].value").value(121));
        mockMvc.perform(get("/api/lovs/employees").with(asEmployee())).andExpect(jsonPath("$", hasSize(107)));
        mockMvc.perform(get("/api/lovs/departments").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(27)))
                .andExpect(jsonPath("$[0].label").value("Accounting"))
                .andExpect(jsonPath("$[0].value").value(110));
        mockMvc.perform(get("/api/lovs/jobs").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(19)))
                .andExpect(jsonPath("$[0].value").value("FI_ACCOUNT"))
                .andExpect(jsonPath("$[0].label").value("Accountant"));
        mockMvc.perform(get("/api/lovs/countries").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(25)))
                .andExpect(jsonPath("$[0].value").value("AR"))
                .andExpect(jsonPath("$[0].label").value("Argentina"));
        // all locations, also those without a department; no state province for Roma
        mockMvc.perform(get("/api/lovs/locations").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(23)))
                .andExpect(jsonPath("$[?(@.value == 1000)].label").value("1297 Via Cola di Rie, 00989, Roma, IT"))
                .andExpect(jsonPath("$[?(@.value == 1700)].label").value("2004 Charade Rd, 98199, Seattle, Washington, US"));
    }

    @Test
    void aNullFirstNameIsAnEmptyStringInTheNameLovs() throws Exception {
        jdbc.update("update employees set first_name = null where employee_id = 100");
        mockMvc.perform(get("/api/lovs/managers").with(asEmployee()))
                .andExpect(jsonPath("$[0].value").value(100))
                .andExpect(jsonPath("$[0].label").value(" King"));
    }

    @Test
    void staticLovs() throws Exception {
        mockMvc.perform(get("/api/lovs/request-reasons").with(asEmployee()))
                .andExpect(jsonPath("$[*].value",
                        contains("Maternity Leave", "Medical Appointment", "Sick Leave", "Vacation")));
        mockMvc.perform(get("/api/lovs/task-priorities").with(asEmployee()))
                .andExpect(jsonPath("$[*].value", contains(1, 2, 3, 4, 5)))
                .andExpect(jsonPath("$[*].label", contains("Urgent", "High", "Medium", "Low", "Lowest")));
        mockMvc.perform(get("/api/lovs/task-states").with(asEmployee()))
                .andExpect(jsonPath("$[*].value", contains("UNASSIGNED", "ASSIGNED", "INFORMATION_REQUESTED", "COMPLETED", "CANCELLED")));
        mockMvc.perform(get("/api/lovs/workflow-states").with(asEmployee()))
                .andExpect(jsonPath("$[*].value",
                        contains("ACTIVE", "COMPLETED", "SUSPENDED", "TERMINATED", "FAULTED")))
                .andExpect(jsonPath("$[0].label").value("Active"));
    }

    @Test
    void unknownLovIsNotFoundAndLookupsNeedAToken() throws Exception {
        mockMvc.perform(get("/api/lovs/nope").with(asEmployee())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/lovs/managers")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/lovs")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/countries")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/regions")).andExpect(status().isUnauthorized());
    }

    @Test
    void countriesAndRegions() throws Exception {
        mockMvc.perform(get("/api/countries?size=100").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(25))
                .andExpect(jsonPath("$.content[0].countryId").value("AR"))
                .andExpect(jsonPath("$.content[0].countryName").value("Argentina"))
                .andExpect(jsonPath("$.content[0].regionName").value("Americas"));
        mockMvc.perform(get("/api/countries?regionId=10&search=united&sort=countryId,desc").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].countryId", contains("GB")));
        mockMvc.perform(get("/api/countries?sort=nope").with(asEmployee())).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/regions").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].regionId", contains(10, 20, 30, 40, 50)))
                .andExpect(jsonPath("$.content[0].regionName").value("Europe"));
        mockMvc.perform(get("/api/regions?search=ame&sort=regionName").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].regionName", contains("Americas")));
    }
}
