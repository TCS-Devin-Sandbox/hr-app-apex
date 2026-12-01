package com.tcs.hr.controller;

import com.tcs.hr.dto.DashboardDtos.DepartmentCount;
import com.tcs.hr.dto.DashboardDtos.HireYearCount;
import com.tcs.hr.dto.DashboardDtos.JobCount;
import com.tcs.hr.dto.DashboardDtos.KpiCard;
import com.tcs.hr.dto.DashboardDtos.SalaryDistribution;
import com.tcs.hr.dto.DashboardDtos.SalaryGrowthSeries;
import com.tcs.hr.dto.DrillDownEmployee;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.service.DashboardService;
import com.tcs.hr.service.DrillDownService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
// APEX: f101 P1 KPI Cards region, export/f101/readable/application/pages/p00001.yaml:797.
// APEX: f101 P1 Employees Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:41.
// APEX: f101 P1 Employees Distribution by Job Title region, export/f101/readable/application/pages/p00001.yaml:678.
// APEX: f101 P1 Employees by Hire Date region, export/f101/readable/application/pages/p00001.yaml:1073.
// APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
// APEX: f101 P1 Salary Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:910.
@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final DrillDownService drillDownService;

    public DashboardController(DashboardService dashboardService, DrillDownService drillDownService) {
        this.dashboardService = dashboardService;
        this.drillDownService = drillDownService;
    }

    // APEX: f101 P1 KPI Cards region, export/f101/readable/application/pages/p00001.yaml:797.
    @GetMapping("/kpis")
    @Operation(summary = "KPI cards of the Home page (page 1)")
    public List<KpiCard> kpis() {
        return dashboardService.kpis();
    }

    // APEX: f101 P1 Employees Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:41.
    @GetMapping("/employees-by-department")
    @Operation(summary = "Donut chart: employees per department (page 1)")
    public List<DepartmentCount> employeesByDepartment() {
        return dashboardService.employeesByDepartment();
    }

    // APEX: f101 P1 Employees by Hire Date region, export/f101/readable/application/pages/p00001.yaml:1073.
    @GetMapping("/employees-by-hire-year")
    @Operation(summary = "Area chart: employees per hire year from 2014 (page 1)")
    public List<HireYearCount> employeesByHireYear() {
        return dashboardService.employeesByHireYear();
    }

    // APEX: f101 P1 Employees Distribution by Job Title region, export/f101/readable/application/pages/p00001.yaml:678.
    @GetMapping("/employees-by-job")
    @Operation(summary = "Pie chart: employees per job title, ascending by count (page 1)")
    public List<JobCount> employeesByJob() {
        return dashboardService.employeesByJob();
    }

    // APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
    @GetMapping("/salary-growth")
    @Operation(summary = "Stacked area chart: cumulative salary by hire year for Finance, IT, Purchasing, Shipping, Sales (page 1)")
    public List<SalaryGrowthSeries> salaryGrowth() {
        return dashboardService.salaryGrowth();
    }

    // APEX: f101 P1 Salary Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:910.
    @GetMapping("/salary-distribution")
    @Operation(summary = "Range chart: salary range of departments with more than 2 employees (page 1)")
    public List<SalaryDistribution> salaryDistribution() {
        return dashboardService.salaryDistribution();
    }

    // APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
    @GetMapping("/drill-down")
    @Operation(summary = "Employee Drill Down (page 10): employees of a department or a job, paged")
    public PageResponse<DrillDownEmployee> drillDown(@ParameterObject PageQuery query,
                                                     @RequestParam(required = false) Integer departmentId,
                                                     @RequestParam(required = false) String jobId) {
        return drillDownService.find(query, departmentId, jobId);
    }
}
