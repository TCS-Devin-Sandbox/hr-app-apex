package com.hrapp.hr.employee;

import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class EmployeeDetailsIT extends AbstractIntegrationTest {

    @Test
    void hierarchyStartsAtEmployeesWithoutManagerAndOrdersSiblingsByName() throws Exception {
        mockMvc.perform(get("/api/employees/hierarchy").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].employeeId").value(100))
                .andExpect(jsonPath("$[0].employeeName").value("Steven King"))
                .andExpect(jsonPath("$[0].jobTitle").value("President"))
                .andExpect(jsonPath("$[0].level").value(1))
                .andExpect(jsonPath("$[0].status").value(1))
                .andExpect(jsonPath("$[0].children", hasSize(14)))
                .andExpect(jsonPath("$[0].children[0].employeeName").value("Adam Fripp"))
                .andExpect(jsonPath("$[0].children[0].level").value(2))
                .andExpect(jsonPath("$[0].children[0].status").value(-1))
                // Lex Garcia -> Alexander James -> programmers (leaves)
                .andExpect(jsonPath("$[0].children[?(@.employeeId == 102)].children[0].employeeId").value(103))
                .andExpect(jsonPath("$[0].children[?(@.employeeId == 102)].children[0].children[*].employeeName",
                        contains("Bruce Miller", "David Williams", "Diana Nguyen", "Valli Jackson")))
                .andExpect(jsonPath("$[0].children[?(@.employeeId == 102)].children[0].children[0].status").value(0))
                .andExpect(jsonPath("$[0].children[?(@.employeeId == 102)].children[0].children[0].level").value(4));
    }

    @Test
    void hierarchyTreatsARootWithoutReportsAsLeafAndANullFirstNameAsEmpty() throws Exception {
        jdbc.update("update employees set manager_id = null, first_name = null where employee_id = 178");
        mockMvc.perform(get("/api/employees/hierarchy").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                // ' Grant' sorts before 'Steven King'
                .andExpect(jsonPath("$[0].employeeId").value(178))
                .andExpect(jsonPath("$[0].employeeName").value(" Grant"))
                .andExpect(jsonPath("$[0].status").value(0))
                .andExpect(jsonPath("$[0].children", hasSize(0)));
    }

    @Test
    void managementChainRunsFromTheTopManagerDownToTheEmployee() throws Exception {
        mockMvc.perform(get("/api/employees/104/hierarchy").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].employeeId", contains(100, 102, 103, 104)))
                .andExpect(jsonPath("$[*].hierarchyLevel", contains(1, 2, 3, 4)))
                .andExpect(jsonPath("$[0].employeeName").value("Steven King (President)"))
                .andExpect(jsonPath("$[0].managerId").doesNotExist())
                .andExpect(jsonPath("$[3].employeeName").value("Bruce Miller (Programmer)"))
                .andExpect(jsonPath("$[3].managerId").value(103))
                .andExpect(jsonPath("$[3].jobTitle").value("Programmer"));
        mockMvc.perform(get("/api/employees/100/hierarchy").with(asEmployee()))
                .andExpect(jsonPath("$[*].employeeId", contains(100)));
    }

    @Test
    void departmentOfAnEmployeeUsesInnerJoins() throws Exception {
        mockMvc.perform(get("/api/employees/103/department").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentId").value(60))
                .andExpect(jsonPath("$.departmentName").value("IT"))
                .andExpect(jsonPath("$.managerId").value(103))
                .andExpect(jsonPath("$.managerName").value("Alexander James"))
                .andExpect(jsonPath("$.city").value("Southlake"))
                .andExpect(jsonPath("$.countryName").value("United States of America"))
                .andExpect(jsonPath("$.regionName").value("Americas"));
        // no department
        mockMvc.perform(get("/api/employees/178/department").with(asEmployee()))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        // department without location
        jdbc.update("update departments set location_id = null where department_id = 60");
        mockMvc.perform(get("/api/employees/103/department").with(asEmployee())).andExpect(status().isNoContent());
    }

    @Test
    void jobHistoryIsNewestFirstWithOracleYears() throws Exception {
        mockMvc.perform(get("/api/employees/101/job-history").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].startDate", contains("2011-10-28", "2007-09-21")))
                .andExpect(jsonPath("$[*].endDate", contains("2015-03-15", "2011-10-27")))
                .andExpect(jsonPath("$[*].jobTitle", contains("Accounting Manager", "Public Accountant")))
                .andExpect(jsonPath("$[*].departmentName", contains("Accounting", "Accounting")))
                .andExpect(jsonPath("$[*].years", contains(3.4, 4.1)));
        mockMvc.perform(get("/api/employees/100/job-history").with(asEmployee()))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        // inner join: a history row without department is not listed
        jdbc.update("update job_history set department_id = null where employee_id = 102");
        mockMvc.perform(get("/api/employees/102/job-history").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void detailRegionsOfAnUnknownEmployeeAreNotFoundAndNeedAToken() throws Exception {
        for (String region : new String[] {"hierarchy", "department", "job-history"}) {
            mockMvc.perform(get("/api/employees/999/" + region).with(asEmployee())).andExpect(status().isNotFound());
            mockMvc.perform(get("/api/employees/100/" + region)).andExpect(status().isUnauthorized());
        }
    }
}
