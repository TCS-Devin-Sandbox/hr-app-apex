package com.hrapp.dashboard;

import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Employee Drill Down (page 10). */
class DrillDownIT extends AbstractIntegrationTest {

    private static final String URL = "/api/dashboard/drill-down";

    @Test
    void withoutTokenIs401() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=60")).andExpect(status().isUnauthorized());
    }

    @Test
    void byDepartment() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=60").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.content[*].employeeId", contains(103, 104, 105, 106, 107)))
                .andExpect(jsonPath("$.content[0].firstName").value("Alexander"))
                .andExpect(jsonPath("$.content[0].departmentName").value("IT"))
                .andExpect(jsonPath("$.content[0].jobId").value("IT_PROG"))
                .andExpect(jsonPath("$.content[0].jobTitle").value("Programmer"))
                .andExpect(jsonPath("$.content[0].email").isString())
                .andExpect(jsonPath("$.content[0].hireDate").isString())
                .andExpect(jsonPath("$.content[0].salary").doesNotExist());
    }

    @Test
    void byJobExcludesTheEmployeeWithoutDepartment() throws Exception {
        // 30 sales representatives, one of them (178) has no department: legacy NVL quirk
        mockMvc.perform(get(URL + "?jobId=SA_REP&size=100").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(29))
                .andExpect(jsonPath("$.content[*].jobId", everyItem(is("SA_REP"))))
                .andExpect(jsonPath("$.content[?(@.employeeId == 178)]", hasSize(0)));
    }

    @Test
    void withoutFilterListsEveryEmployeeThatHasADepartment() throws Exception {
        mockMvc.perform(get(URL).with(asAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(106))
                .andExpect(jsonPath("$.size").value(20))
                .andExpect(jsonPath("$.totalPages").value(6))
                .andExpect(jsonPath("$.sort", contains("employeeId,asc")));
    }

    @Test
    void bothFiltersAreCombined() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=80&jobId=SA_MAN").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(5));
        mockMvc.perform(get(URL + "?departmentId=60&jobId=SA_MAN").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void pagingSortingAndSearch() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=50&size=10&page=4&sort=lastName,desc").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(45))
                .andExpect(jsonPath("$.totalPages").value(5))
                .andExpect(jsonPath("$.page").value(4))
                .andExpect(jsonPath("$.content", hasSize(5)))
                .andExpect(jsonPath("$.sort", contains("lastName,desc")));
        mockMvc.perform(get(URL + "?departmentId=60&sort=jobTitle&sort=firstName,desc").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].firstName").value("Valli"));
        mockMvc.perform(get(URL + "?departmentId=60&search=ajames").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].employeeId").value(103));
        mockMvc.perform(get(URL + "?search=programmer").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(5));
    }

    @Test
    void unknownIdsGiveAnEmptyReportAsInTheLegacyPage() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=9999").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0))
                .andExpect(jsonPath("$.content", hasSize(0)));
        mockMvc.perform(get(URL + "?jobId=NOPE").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void badParametersAre400() throws Exception {
        mockMvc.perform(get(URL + "?departmentId=abc").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("departmentId"));
        mockMvc.perform(get(URL + "?sort=salary").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("sort"));
        mockMvc.perform(get(URL + "?size=0").with(asEmployee())).andExpect(status().isBadRequest());
        mockMvc.perform(get(URL + "?page=-1").with(asEmployee())).andExpect(status().isBadRequest());
    }
}
