package com.hrapp.dashboard;

import java.math.BigDecimal;
import java.util.List;

/** Response records of the Home dashboard (page 1) and the Charts page (page 9). */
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
