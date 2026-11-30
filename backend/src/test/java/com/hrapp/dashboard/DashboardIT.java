package com.hrapp.dashboard;

import com.fasterxml.jackson.databind.JsonNode;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.Year;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Home dashboard (page 1) and Charts (page 9) against the standard HR seed: 107 employees, 27 departments, 19 jobs. */
class DashboardIT extends AbstractIntegrationTest {

    private JsonNode getJson(String path) throws Exception {
        return objectMapper.readTree(mockMvc.perform(get(path).with(asEmployee()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    private static JsonNode find(JsonNode array, String field, String value) {
        for (JsonNode node : array) {
            if (node.get(field).asText().equals(value)) {
                return node;
            }
        }
        throw new AssertionError(field + "=" + value + " not found in " + array);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/api/dashboard/kpis", "/api/dashboard/employees-by-department", "/api/dashboard/employees-by-hire-year",
            "/api/dashboard/employees-by-job", "/api/dashboard/salary-growth", "/api/dashboard/salary-distribution",
            "/api/dashboard/drill-down",
            "/api/charts/employees-by-job", "/api/charts/average-salary-by-job", "/api/charts/salary-range-by-job"})
    void everyEndpointNeedsATokenAndIsOpenToEveryRole(String path) throws Exception {
        mockMvc.perform(get(path)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401)).andExpect(jsonPath("$.path").value(path));
        mockMvc.perform(get(path).with(asEmployee())).andExpect(status().isOk());
        mockMvc.perform(get(path).with(asManager())).andExpect(status().isOk());
        mockMvc.perform(get(path).with(asAdmin())).andExpect(status().isOk());
    }

    @Test
    void endpointsAreReadOnly() throws Exception {
        mockMvc.perform(post("/api/dashboard/kpis").with(asAdmin())).andExpect(status().isMethodNotAllowed());
    }

    @Test
    void kpiCardsInLegacyOrderWithLegacyFormatting() throws Exception {
        mockMvc.perform(get("/api/dashboard/kpis").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title",
                        contains("Total Employees", "Departments", "Average Salary", "New Hires This Year")))
                .andExpect(jsonPath("$[*].icon",
                        contains("fa fa-users", "fa fa-building-o", "fa fa-money-bag", "fa fa-briefcase")))
                .andExpect(jsonPath("$[0].value").value("107"))
                // distinct department ids of EMPLOYEES (11), not the 27 rows of DEPARTMENTS
                .andExpect(jsonPath("$[1].value").value("11"))
                .andExpect(jsonPath("$[2].value").value("$6,462"))
                .andExpect(jsonPath("$[3].value").value("0"))
                .andExpect(jsonPath("$[0].link").value(nullValue()));
    }

    @Test
    void kpisFollowTheData() throws Exception {
        jdbc.update("update employees set hire_date = current_date, salary = 123456 where employee_id in (100, 101)");
        jdbc.update("update employees set department_id = null where department_id = 10");
        JsonNode kpis = getJson("/api/dashboard/kpis");
        assertThat(kpis.get(1).get("value").asText()).isEqualTo("10");
        assertThat(kpis.get(3).get("value").asText()).isEqualTo("2");
        Long avg = jdbc.queryForObject("select round(avg(salary)) from employees", Long.class);
        assertThat(kpis.get(2).get("value").asText()).isEqualTo(String.format(java.util.Locale.US, "$%,d", avg));
    }

    @Test
    void employeesByDepartmentCountsOnlyDepartmentsWithEmployees() throws Exception {
        JsonNode rows = getJson("/api/dashboard/employees-by-department");
        assertThat(rows).hasSize(11);
        JsonNode shipping = find(rows, "departmentName", "Shipping");
        assertThat(shipping.get("departmentId").asInt()).isEqualTo(50);
        assertThat(shipping.get("totalEmployees").asInt()).isEqualTo(45);
        assertThat(find(rows, "departmentName", "Sales").get("totalEmployees").asInt()).isEqualTo(34);
        int total = 0;
        for (JsonNode row : rows) {
            total += row.get("totalEmployees").asInt();
        }
        // employee 178 has no department and is not counted
        assertThat(total).isEqualTo(106);
    }

    @Test
    void employeesByJobIsSortedByCountAscending() throws Exception {
        JsonNode rows = getJson("/api/dashboard/employees-by-job");
        assertThat(rows).hasSize(19);
        List<Integer> counts = new ArrayList<>();
        rows.forEach(r -> counts.add(r.get("totalEmployees").asInt()));
        assertThat(counts).isSorted();
        assertThat(counts.stream().mapToInt(Integer::intValue).sum()).isEqualTo(107);
        JsonNode last = rows.get(rows.size() - 1);
        assertThat(last.get("totalEmployees").asInt()).isEqualTo(30);
        assertThat(last.get("jobId").asText()).isEqualTo("SA_REP");
        assertThat(find(rows, "jobId", "IT_PROG").get("jobTitle").asText()).isEqualTo("Programmer");
    }

    @Test
    void employeesByHireYearStartsAt2014() throws Exception {
        JsonNode rows = getJson("/api/dashboard/employees-by-hire-year");
        List<Integer> years = new ArrayList<>();
        rows.forEach(r -> years.add(r.get("year").asInt()));
        assertThat(years).isNotEmpty().isSorted().allMatch(y -> y >= 2014);
        for (JsonNode row : rows) {
            Integer expected = jdbc.queryForObject(
                    "select count(*) from employees where extract(year from hire_date) = ?", Integer.class, row.get("year").asInt());
            assertThat(row.get("totalEmployees").asInt()).isEqualTo(expected);
        }
        Integer before2014 = jdbc.queryForObject(
                "select count(*) from employees where hire_date < date '2014-01-01'", Integer.class);
        assertThat(before2014).isPositive();
        int sum = 0;
        for (JsonNode row : rows) {
            sum += row.get("totalEmployees").asInt();
        }
        assertThat(sum).isEqualTo(107 - before2014);
    }

    @Test
    void salaryGrowthHasFiveSeriesOverTheTenYearsBeforeTheCurrentYear() throws Exception {
        JsonNode series = getJson("/api/dashboard/salary-growth");
        List<String> names = new ArrayList<>();
        series.forEach(s -> names.add(s.get("departmentName").asText()));
        assertThat(names).containsExactly("Finance", "IT", "Purchasing", "Shipping", "Sales");
        assertThat(series.get(0).get("departmentId").asInt()).isEqualTo(100);

        int currentYear = Year.now().getValue();
        for (JsonNode s : series) {
            JsonNode points = s.get("points");
            assertThat(points).hasSize(10);
            assertThat(points.get(0).get("year").asInt()).isEqualTo(currentYear - 10);
            assertThat(points.get(9).get("year").asInt()).isEqualTo(currentYear - 1);
        }
    }

    @Test
    void salaryGrowthIsARunningTotalOfSalariesByHireYear() throws Exception {
        int currentYear = Year.now().getValue();
        // IT (60): move every hire out of the window, then two into it
        jdbc.update("update employees set hire_date = make_date(?, 6, 1) where department_id = 60", currentYear - 20);
        jdbc.update("update employees set hire_date = make_date(?, 3, 1), salary = 1000 where employee_id = 103", currentYear - 8);
        jdbc.update("update employees set hire_date = make_date(?, 3, 1), salary = 2500 where employee_id = 104", currentYear - 5);
        // a hire in the current year is outside the window
        jdbc.update("update employees set hire_date = current_date, salary = 9999 where employee_id = 105");

        JsonNode points = find(getJson("/api/dashboard/salary-growth"), "departmentName", "IT").get("points");
        for (JsonNode p : points) {
            int year = p.get("year").asInt();
            double expectedCumulative = year < currentYear - 8 ? 0 : year < currentYear - 5 ? 1000 : 3500;
            assertThat(p.get("cumulativeSalary").asDouble()).as("year %s", year).isEqualTo(expectedCumulative);
            if (year == currentYear - 8) {
                assertThat(p.get("sumSalary").asDouble()).isEqualTo(1000);
            } else if (year == currentYear - 5) {
                assertThat(p.get("sumSalary").asDouble()).isEqualTo(2500);
            } else {
                assertThat(p.get("sumSalary").isNull()).isTrue();
            }
        }
    }

    @Test
    void salaryDistributionOnlyForDepartmentsWithMoreThanTwoEmployees() throws Exception {
        mockMvc.perform(get("/api/dashboard/salary-distribution").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].departmentName",
                        contains("Executive", "Finance", "IT", "Purchasing", "Sales", "Shipping")));
        JsonNode it = find(getJson("/api/dashboard/salary-distribution"), "departmentName", "IT");
        // IT salaries: 9000, 6000, 4800, 4800, 4200
        assertThat(it.get("minSalary").asDouble()).isEqualTo(4200);
        assertThat(it.get("maxSalary").asDouble()).isEqualTo(9000);
        assertThat(it.get("medianSalary").asDouble()).isEqualTo(4800);
        assertThat(it.get("averageSalary").asDouble()).isEqualTo(5760);

        // Accounting has 2 employees; a third one makes it appear
        jdbc.update("update employees set department_id = 110 where employee_id = 200");
        mockMvc.perform(get("/api/dashboard/salary-distribution").with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[0].departmentName").value("Accounting"));
    }

    @Test
    void chartEmployeesByJob() throws Exception {
        JsonNode rows = getJson("/api/charts/employees-by-job");
        assertThat(rows).hasSize(19);
        assertThat(find(rows, "jobTitle", "Sales Representative").get("employeeCount").asInt()).isEqualTo(30);
        assertThat(find(rows, "jobTitle", "President").get("employeeCount").asInt()).isEqualTo(1);
    }

    @Test
    void chartAverageSalaryByJobIsNotRounded() throws Exception {
        JsonNode rows = getJson("/api/charts/average-salary-by-job");
        assertThat(rows).hasSize(19);
        assertThat(find(rows, "jobTitle", "Programmer").get("averageSalary").asDouble()).isEqualTo(5760);
        assertThat(find(rows, "jobTitle", "President").get("averageSalary").asDouble()).isEqualTo(24000);
        jdbc.update("update employees set salary = 4801 where employee_id = 105");
        assertThat(find(getJson("/api/charts/average-salary-by-job"), "jobTitle", "Programmer").get("averageSalary").asDouble())
                .isEqualTo(5760.2);
    }

    @Test
    void chartSalaryRangeComesFromTheJobsTable() throws Exception {
        JsonNode rows = getJson("/api/charts/salary-range-by-job");
        assertThat(rows).hasSize(19);
        JsonNode programmer = find(rows, "jobTitle", "Programmer");
        assertThat(programmer.get("minSalary").asInt()).isEqualTo(4000);
        assertThat(programmer.get("maxSalary").asInt()).isEqualTo(10000);

        // a job without employees is still listed, and null bounds stay null
        jdbc.update("insert into jobs (job_id, job_title) values ('NEW_JOB', 'Brand New Job')");
        JsonNode added = find(getJson("/api/charts/salary-range-by-job"), "jobTitle", "Brand New Job");
        assertThat(added.get("minSalary").isNull()).isTrue();
        assertThat(added.get("maxSalary").isNull()).isTrue();
        assertThat(getJson("/api/charts/employees-by-job")).hasSize(19);
    }
}
