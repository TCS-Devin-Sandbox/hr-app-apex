package com.hrapp.hr.job;

import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class JobIT extends AbstractIntegrationTest {

    @Test
    void jobsComeFromTheDetailsViewWithCountsAndSalaryAggregates() throws Exception {
        mockMvc.perform(get("/api/jobs?size=10").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(19))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.content[0].jobTitle").value("Accountant"))
                .andExpect(jsonPath("$.content[0].jobId").value("FI_ACCOUNT"));
        mockMvc.perform(get("/api/jobs?search=programmer").with(asEmployee()))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].jobId").value("IT_PROG"))
                .andExpect(jsonPath("$.content[0].currentEmployees").value(5))
                .andExpect(jsonPath("$.content[0].pastEmployees").value(1))
                .andExpect(jsonPath("$.content[0].minSalary").value(4200.0))
                .andExpect(jsonPath("$.content[0].avgSalary").value(5760.0))
                .andExpect(jsonPath("$.content[0].maxSalary").value(9000.0));
        mockMvc.perform(get("/api/jobs?sort=currentEmployees,desc&size=1").with(asEmployee()))
                .andExpect(jsonPath("$.content[0].jobId").value("SA_REP"))
                .andExpect(jsonPath("$.content[0].currentEmployees").value(30));
        mockMvc.perform(get("/api/jobs?sort=nope").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void currentEmployeesOfAJob() throws Exception {
        mockMvc.perform(get("/api/jobs/IT_PROG/current-employees?sort=salary,desc").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.content[*].jobId", everyItem(is("IT_PROG"))))
                .andExpect(jsonPath("$.content[0].employeeId").value(103))
                .andExpect(jsonPath("$.content[0].salary").value(9000.0))
                .andExpect(jsonPath("$.content[0].hireDate").value("2016-01-03"));
        mockMvc.perform(get("/api/jobs/IT_PROG/current-employees?search=bruce").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(104)));
        mockMvc.perform(get("/api/jobs/ST_CLERK/current-employees?size=7&page=2").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(20))
                .andExpect(jsonPath("$.content", hasSize(6)));
    }

    @Test
    void pastEmployeesOfAJobAreItsHistoryRows() throws Exception {
        mockMvc.perform(get("/api/jobs/ST_CLERK/past-employees").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[*].employeeId", contains(114, 122)))
                .andExpect(jsonPath("$.content[0].firstName").value("Den"))
                .andExpect(jsonPath("$.content[0].startDate").value("2016-03-24"))
                .andExpect(jsonPath("$.content[0].endDate").value("2017-12-31"))
                .andExpect(jsonPath("$.content[0].jobId").value("ST_CLERK"));
        mockMvc.perform(get("/api/jobs/ST_CLERK/past-employees?sort=startDate,desc&size=1").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(122)))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.sort", contains("startDate,desc")));
        mockMvc.perform(get("/api/jobs/ST_CLERK/past-employees?search=payam").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].employeeId", contains(122)));
        mockMvc.perform(get("/api/jobs/AD_PRES/past-employees").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/jobs/ST_CLERK/past-employees?sort=salary").with(asEmployee()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownJobIsNotFoundAndJobsAreReadOnlyAndNeedAToken() throws Exception {
        mockMvc.perform(get("/api/jobs/NOPE/current-employees").with(asEmployee())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/jobs/NOPE/past-employees").with(asEmployee())).andExpect(status().isNotFound());
        mockMvc.perform(post("/api/jobs").with(asAdmin()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isMethodNotAllowed());
        mockMvc.perform(get("/api/jobs")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/jobs/IT_PROG/current-employees")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/jobs/IT_PROG/past-employees")).andExpect(status().isUnauthorized());
    }
}
