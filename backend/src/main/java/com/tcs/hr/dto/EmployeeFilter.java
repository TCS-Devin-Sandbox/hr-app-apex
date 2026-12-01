package com.tcs.hr.dto;

import io.swagger.v3.oas.annotations.Parameter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Column filters of the employee lists (Interactive Reports of pages 2 and 10, grid of page 22). */
// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
public record EmployeeFilter(
        @Parameter(description = "Department id(s); repeatable") List<Integer> departmentId,
        @Parameter(description = "Job id(s); repeatable") List<String> jobId,
        @Parameter(description = "Manager id(s); repeatable") List<Integer> managerId,
        @Parameter(description = "First name contains (case-insensitive)") String firstName,
        @Parameter(description = "Last name contains") String lastName,
        @Parameter(description = "Email contains") String email,
        @Parameter(description = "Phone number contains") String phoneNumber,
        @Parameter(description = "Hired on or after") LocalDate hireDateFrom,
        @Parameter(description = "Hired on or before") LocalDate hireDateTo,
        @Parameter(description = "Salary at least") BigDecimal salaryMin,
        @Parameter(description = "Salary at most") BigDecimal salaryMax,
        @Parameter(description = "Page 10 where clause DEPARTMENT_ID = NVL(:dept, DEPARTMENT_ID): also hides employees without a department")
        Boolean drillDown) {
}
