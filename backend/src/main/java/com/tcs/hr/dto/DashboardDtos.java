package com.tcs.hr.dto;

import java.math.BigDecimal;
import java.util.List;

/** Response records of the Home dashboard (page 1) and the Charts page (page 9). */
// APEX: f101 P1 KPI Cards region, export/f101/readable/application/pages/p00001.yaml:797.
// APEX: f101 P1 Employees Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:41.
// APEX: f101 P1 Employees Distribution by Job Title region, export/f101/readable/application/pages/p00001.yaml:678.
// APEX: f101 P1 Employees by Hire Date region, export/f101/readable/application/pages/p00001.yaml:1073.
// APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
// APEX: f101 P1 Salary Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:910.
// APEX: f101 P9 Percentage of Employees by Job Title region, export/f101/readable/application/pages/p00009.yaml:84.
// APEX: f101 P9 Average Salary by Job Title region, export/f101/readable/application/pages/p00009.yaml:195.
// APEX: f101 P9 Salary Range for Each Job region, export/f101/readable/application/pages/p00009.yaml:359.
public final class DashboardDtos {

    private DashboardDtos() {
    }

    /** One KPI card of page 1; {@code value} is the display text of the legacy query, {@code link} is always null there. */
    public record KpiCard(String title, String value, String icon, String link) {
    }

    public record DepartmentCount(Integer departmentId, String departmentName, long totalEmployees) {
    }

    public record JobCount(String jobId, String jobTitle, long totalEmployees) {
    }

    public record HireYearCount(int year, long totalEmployees) {
    }

    /** {@code sumSalary} is null for a year without hires (the chart renders the gap as zero). */
    public record SalaryGrowthPoint(int year, BigDecimal sumSalary, BigDecimal cumulativeSalary) {
    }

    public record SalaryGrowthSeries(Integer departmentId, String departmentName, List<SalaryGrowthPoint> points) {
    }

    public record SalaryDistribution(String departmentName, BigDecimal minSalary, BigDecimal maxSalary,
                                     BigDecimal medianSalary, BigDecimal averageSalary) {
    }

    public record JobEmployeeCount(String jobTitle, long employeeCount) {
    }

    public record JobAverageSalary(String jobTitle, BigDecimal averageSalary) {
    }

    public record JobSalaryRange(String jobTitle, BigDecimal minSalary, BigDecimal maxSalary) {
    }
}
