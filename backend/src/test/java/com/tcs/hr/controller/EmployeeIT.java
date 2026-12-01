package com.tcs.hr.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.tcs.hr.security.Role;
import com.tcs.hr.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class EmployeeIT extends AbstractIntegrationTest {

    static Map<String, Object> body() {
        Map<String, Object> b = new HashMap<>();
        b.put("firstName", "Ada");
        b.put("lastName", "Lovelace");
        b.put("email", "ALOVELACE");
        b.put("phoneNumber", "1.555.0100");
        b.put("hireDate", "2024-02-29");
        b.put("jobId", "IT_PROG");
        b.put("salary", 5000);
        b.put("commissionPct", null);
        b.put("managerId", 103);
        b.put("departmentId", 60);
        return b;
    }

    private JsonNode read(int id) throws Exception {
        return objectMapper.readTree(mockMvc.perform(get("/api/employees/" + id).with(asEmployee()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    private Map<String, Object> bodyOf(int id) throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Object> b = objectMapper.convertValue(read(id), Map.class);
        return b;
    }

    // ---- list ----------------------------------------------------------------------------

    @Test
    void listIsPagedAndOrderedByEmployeeIdLikeTheReport() throws Exception {
        mockMvc.perform(get("/api/employees").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(107))
                .andExpect(jsonPath("$.size").value(20))
                .andExpect(jsonPath("$.totalPages").value(6))
                .andExpect(jsonPath("$.content", hasSize(20)))
                .andExpect(jsonPath("$.content[0].employeeId").value(100))
                .andExpect(jsonPath("$.content[0].jobTitle").value("President"))
                .andExpect(jsonPath("$.content[0].departmentName").value("Executive"))
                .andExpect(jsonPath("$.content[0].managerName").doesNotExist())
                .andExpect(jsonPath("$.content[1].managerName").value("Steven King"))
                .andExpect(jsonPath("$.content[0].rowVersion").isString());
    }

    @Test
    void listSortsByLovDisplayValueAndPages() throws Exception {
        mockMvc.perform(get("/api/employees?sort=salary,desc&sort=lastName&size=3&page=1").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.content", hasSize(3)))
                .andExpect(jsonPath("$.sort", contains("salary,desc", "lastName,asc")));
        mockMvc.perform(get("/api/employees?sort=departmentName&size=200").with(asManager()))
                .andExpect(status().isOk())
                // the employee without a department is kept by the sort join
                .andExpect(jsonPath("$.content", hasSize(107)))
                .andExpect(jsonPath("$.content[0].departmentName").value("Accounting"));
    }

    @Test
    void listFiltersByDepartmentAndJobAndSearchText() throws Exception {
        mockMvc.perform(get("/api/employees?departmentId=60").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.content[*].jobId", everyItem(is("IT_PROG"))));
        mockMvc.perform(get("/api/employees?departmentId=60&departmentId=90").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(8));
        mockMvc.perform(get("/api/employees?jobId=AD_VP&salaryMin=17000&hireDateTo=2012-01-01").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(102)));
        // search matches the display value of the job LOV
        mockMvc.perform(get("/api/employees?search=presid").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(100, 101, 102)));
        mockMvc.perform(get("/api/employees?lastName=king&firstName=stev").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(100)));
    }

    @Test
    void drillDownByJobHidesEmployeesWithoutDepartment() throws Exception {
        mockMvc.perform(get("/api/employees?jobId=SA_REP&size=100").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", hasItem(178)));
        mockMvc.perform(get("/api/employees?jobId=SA_REP&size=100&drillDown=true").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(29))
                .andExpect(jsonPath("$.content[*].employeeId", not(hasItem(178))));
    }

    @Test
    void listRejectsUnknownSortAndBadPaging() throws Exception {
        mockMvc.perform(get("/api/employees?sort=password").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("sort"));
        mockMvc.perform(get("/api/employees?size=0").with(asEmployee())).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/employees?departmentId=abc").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void everyRouteNeedsAToken() throws Exception {
        mockMvc.perform(get("/api/employees")).andExpect(status().isOk());
        mockMvc.perform(get("/api/employees/100")).andExpect(status().isOk());
        mockMvc.perform(get("/api/employees/hierarchy")).andExpect(status().isOk());
        mockMvc.perform(post("/api/employees").contentType(MediaType.APPLICATION_JSON).content(json(body())))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/employees/100").contentType(MediaType.APPLICATION_JSON).content(json(body())))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/employees/100")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/employees/batch").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        assertThat(jdbc.queryForObject("select count(*) from employees", Integer.class)).isEqualTo(107);
    }

    // ---- form (page 3) -------------------------------------------------------------------

    /** DISCOVERY 5.3: employees are writable by every authenticated role, so no role gets 403. */
    @ParameterizedTest
    @EnumSource(Role.class)
    void everyRoleCreatesUpdatesAndDeletes(Role role) throws Exception {
        String created = mockMvc.perform(post("/api/employees").with(as(role))
                        .contentType(MediaType.APPLICATION_JSON).content(json(body())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeId").value(207))
                .andExpect(jsonPath("$.jobTitle").value("Programmer"))
                .andExpect(jsonPath("$.departmentName").value("IT"))
                .andExpect(jsonPath("$.managerName").value("Alexander James"))
                .andReturn().getResponse().getContentAsString();
        String version = objectMapper.readTree(created).get("rowVersion").asText();

        Map<String, Object> change = body();
        change.put("salary", 5500.5);
        change.put("managerId", null);
        change.put("rowVersion", version);
        String updated = mockMvc.perform(put("/api/employees/207").with(as(role))
                        .contentType(MediaType.APPLICATION_JSON).content(json(change)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.salary").value(5500.5))
                .andExpect(jsonPath("$.managerId").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        String newVersion = objectMapper.readTree(updated).get("rowVersion").asText();
        assertThat(newVersion).isNotEqualTo(version);

        mockMvc.perform(delete("/api/employees/207").param("rowVersion", newVersion).with(as(role)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/employees/207").with(as(role))).andExpect(status().isNotFound());
    }

    @Test
    void createStoresTextUntrimmedAndIgnoresAnIdInTheBody() throws Exception {
        Map<String, Object> b = body();
        b.put("employeeId", 999);
        b.put("firstName", " Ada ");
        b.put("phoneNumber", "");
        mockMvc.perform(post("/api/employees").with(asEmployee()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeId").value(207))
                .andExpect(jsonPath("$.firstName").value(" Ada "))
                .andExpect(jsonPath("$.phoneNumber").doesNotExist());
    }

    @Test
    void createValidatesRequiredItemsAndLengths() throws Exception {
        Map<String, Object> b = body();
        b.remove("firstName");
        b.put("departmentId", null);
        b.put("salary", null);
        b.put("lastName", "x".repeat(26));
        mockMvc.perform(post("/api/employees").with(asAdmin()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[?(@.field == 'firstName')].message", hasItem("First Name must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'departmentId')].message", hasItem("Department must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'salary')].message", hasItem("Salary must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'lastName')].message", hasItem("size must be between 0 and 25")));
        b = body();
        b.put("hireDate", "29.02.2024");
        mockMvc.perform(post("/api/employees").with(asAdmin()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void databaseForeignKeysReturnFieldErrors() throws Exception {
        Map<String, Object> unknownJob = body();
        unknownJob.put("jobId", "NOPE");
        Map<String, Object> unknownDepartment = body();
        unknownDepartment.put("departmentId", 999);
        for (var invalid : Map.of("jobId", unknownJob, "departmentId", unknownDepartment).entrySet()) {
            mockMvc.perform(post("/api/employees").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                            .content(json(invalid.getValue())))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors[0].field").value(invalid.getKey()))
                    .andExpect(jsonPath("$.errors[0].message").value("Validation failed"));
        }
        assertThat(jdbc.queryForObject("select count(*) from employees", Integer.class)).isEqualTo(107);
    }

    @Test
    void updateNeedsTheCurrentRowVersion() throws Exception {
        Map<String, Object> b = bodyOf(104);
        b.put("salary", 6100);
        String stale = (String) b.get("rowVersion");
        mockMvc.perform(put("/api/employees/104").with(asManager()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isOk());
        // second save with the checksum of the first read
        mockMvc.perform(put("/api/employees/104").with(asManager()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isConflict());
        b.remove("rowVersion");
        mockMvc.perform(put("/api/employees/104").with(asManager()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/employees/104").param("rowVersion", stale).with(asManager()))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/employees/104").with(asManager())).andExpect(status().isConflict());
        assertThat(read(104).get("salary").decimalValue()).isEqualByComparingTo("6100");
    }

    @Test
    void unknownEmployeeIsNotFound() throws Exception {
        mockMvc.perform(get("/api/employees/999").with(asEmployee())).andExpect(status().isNotFound());
        mockMvc.perform(put("/api/employees/999").with(asEmployee()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body()))).andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/employees/999").with(asEmployee())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/employees/abc").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void deletingAReferencedEmployeeReturnsBadRequest() throws Exception {
        String version = read(103).get("rowVersion").asText();
        mockMvc.perform(delete("/api/employees/103").param("rowVersion", version).with(asAdmin()))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/employees/103").with(asAdmin())).andExpect(status().isOk());
    }

    // ---- inline edit (page 22 row) -------------------------------------------------------

    @Test
    void inlineEditTrimsTextAndAllowsEmptyOptionalColumns() throws Exception {
        Map<String, Object> b = bodyOf(104);
        b.put("firstName", "  Bruce  ");
        b.put("lastName", " Miller-Smith ");
        b.put("salary", null);
        b.put("departmentId", null);
        mockMvc.perform(patch("/api/employees/104").with(asEmployee()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Bruce"))
                .andExpect(jsonPath("$.lastName").value("Miller-Smith"))
                .andExpect(jsonPath("$.salary").doesNotExist())
                .andExpect(jsonPath("$.departmentId").doesNotExist());
        // the form would reject the same row
        mockMvc.perform(put("/api/employees/104").with(asEmployee()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isBadRequest());
        b.put("lastName", "   ");
        mockMvc.perform(patch("/api/employees/104").with(asEmployee()).contentType(MediaType.APPLICATION_JSON).content(json(b)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("lastName"));
    }
}
