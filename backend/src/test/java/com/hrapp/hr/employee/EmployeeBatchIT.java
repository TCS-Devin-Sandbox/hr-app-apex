package com.hrapp.hr.employee;

import com.hrapp.common.security.Role;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Quick Edit grid save (page 22). */
class EmployeeBatchIT extends AbstractIntegrationTest {

    private ResultActions save(Object body) throws Exception {
        return mockMvc.perform(post("/api/employees/batch").with(asEmployee())
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private Map<String, Object> row(int id) throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Object> row = objectMapper.readValue(mockMvc.perform(get("/api/employees/" + id).with(asEmployee()))
                .andReturn().getResponse().getContentAsString(), Map.class);
        return row;
    }

    private int count() {
        return jdbc.queryForObject("select count(*) from employees", Integer.class);
    }

    @ParameterizedTest
    @EnumSource(Role.class)
    void savesCreatedUpdatedAndDeletedRowsForEveryRole(Role role) throws Exception {
        Map<String, Object> updated = row(104);
        updated.put("lastName", "  Miller-Smith ");
        Map<String, Object> deleted = row(106);
        Map<String, Object> created = EmployeeIT.body();
        created.put("firstName", "  Ada ");

        mockMvc.perform(post("/api/employees/batch").with(as(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("created", List.of(created), "updated", List.of(updated),
                                "deleted", List.of(Map.of("employeeId", 106, "rowVersion", deleted.get("rowVersion")))))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.created[0].employeeId").value(207))
                .andExpect(jsonPath("$.created[0].firstName").value("Ada"))
                .andExpect(jsonPath("$.created[0].departmentName").value("IT"))
                .andExpect(jsonPath("$.created[0].rowVersion").isString())
                .andExpect(jsonPath("$.updated[0].lastName").value("Miller-Smith"))
                .andExpect(jsonPath("$.deleted", contains(106)));
        assertThat(count()).isEqualTo(107);
        assertThat(jdbc.queryForObject("select last_name from employees where employee_id = 104", String.class))
                .isEqualTo("Miller-Smith");
    }

    @Test
    void createdRowMayCarryAnExplicitIdWhichDoesNotAdvanceTheSequence() throws Exception {
        Map<String, Object> explicit = EmployeeIT.body();
        explicit.put("employeeId", 500);
        Map<String, Object> generated = EmployeeIT.body();
        generated.put("email", "GENERATED");
        // the grid requires neither first name, salary nor department
        generated.remove("firstName");
        generated.remove("salary");
        generated.remove("departmentId");
        save(Map.of("created", List.of(explicit, generated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.created[*].employeeId", contains(500, 207)))
                .andExpect(jsonPath("$.created[0].jobTitle").value("Programmer"))
                .andExpect(jsonPath("$.created[1].firstName").doesNotExist());
        mockMvc.perform(get("/api/employees/500").with(asEmployee())).andExpect(status().isOk());
        // an id that is already used is a conflict
        Map<String, Object> duplicate = EmployeeIT.body();
        duplicate.put("employeeId", 100);
        duplicate.put("email", "DUPLICATE");
        save(Map.of("created", List.of(duplicate))).andExpect(status().isConflict());
    }

    @Test
    void anErrorRollsBackTheWholeSave() throws Exception {
        Map<String, Object> updated = row(104);
        updated.put("salary", 9999);
        Map<String, Object> created = EmployeeIT.body();
        created.put("email", "SKING");
        save(Map.of("updated", List.of(updated), "created", List.of(created))).andExpect(status().isConflict());
        assertThat(count()).isEqualTo(107);
        assertThat(jdbc.queryForObject("select salary from employees where employee_id = 104", java.math.BigDecimal.class))
                .isEqualByComparingTo("6000");
    }

    @Test
    void staleOrUnknownRowsAreRejected() throws Exception {
        Map<String, Object> stale = row(104);
        jdbc.update("update employees set salary = 6500 where employee_id = 104");
        save(Map.of("updated", List.of(stale))).andExpect(status().isConflict());
        save(Map.of("deleted", List.of(Map.of("employeeId", 104, "rowVersion", stale.get("rowVersion")))))
                .andExpect(status().isConflict());
        save(Map.of("deleted", List.of(Map.of("employeeId", 104)))).andExpect(status().isConflict());
        Map<String, Object> unknown = row(105);
        unknown.put("employeeId", 999);
        save(Map.of("updated", List.of(unknown))).andExpect(status().isNotFound());
        save(Map.of("deleted", List.of(Map.of("employeeId", 999, "rowVersion", "x")))).andExpect(status().isNotFound());
        // deleting a manager violates the foreign key of the reports
        Map<String, Object> manager = row(103);
        save(Map.of("deleted", List.of(Map.of("employeeId", 103, "rowVersion", manager.get("rowVersion")))))
                .andExpect(status().isConflict());
        assertThat(count()).isEqualTo(107);
    }

    @Test
    void rowsAreValidatedWithTheirPosition() throws Exception {
        Map<String, Object> noLastName = EmployeeIT.body();
        noLastName.put("lastName", "   ");
        save(Map.of("created", List.of(EmployeeIT.body(), noLastName)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors", hasSize(1)))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("created[1].lastName"));
        Map<String, Object> noId = row(104);
        noId.remove("employeeId");
        save(Map.of("updated", List.of(noId)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("updated[0].employeeId"));
        save(Map.of("deleted", List.of(Map.of("rowVersion", "x")))).andExpect(status().isBadRequest());
        assertThat(count()).isEqualTo(107);
    }

    @Test
    void anEmptySaveDoesNothing() throws Exception {
        save(Map.of()).andExpect(status().isOk())
                .andExpect(jsonPath("$.created", hasSize(0)))
                .andExpect(jsonPath("$.updated", hasSize(0)))
                .andExpect(jsonPath("$.deleted", hasSize(0)));
    }
}
