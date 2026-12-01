package com.hrapp.dashboard;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.dashboard.DashboardDtos.DepartmentCount;
import com.hrapp.dashboard.DashboardDtos.HireYearCount;
import com.hrapp.dashboard.DashboardDtos.JobCount;
import com.hrapp.dashboard.DashboardDtos.KpiCard;
import com.hrapp.dashboard.DashboardDtos.SalaryDistribution;
import com.hrapp.dashboard.DashboardDtos.SalaryGrowthSeries;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
// APEX: export/f101/readable/application/pages/p00001.yaml:3
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final DrillDownService drillDownService;

    public DashboardController(DashboardService dashboardService, DrillDownService drillDownService) {
        this.dashboardService = dashboardService;
        this.drillDownService = drillDownService;
    }

    @GetMapping("/kpis")
    @Operation(summary = "KPI cards of the Home page (page 1)")
    public List<KpiCard> kpis() {
        return dashboardService.kpis();
    }

    @GetMapping("/employees-by-department")
    @Operation(summary = "Donut chart: employees per department (page 1)")
    public List<DepartmentCount> employeesByDepartment() {
        return dashboardService.employeesByDepartment();
    }

    @GetMapping("/employees-by-hire-year")
    @Operation(summary = "Area chart: employees per hire year from 2014 (page 1)")
    public List<HireYearCount> employeesByHireYear() {
        return dashboardService.employeesByHireYear();
    }

    @GetMapping("/employees-by-job")
    @Operation(summary = "Pie chart: employees per job title, ascending by count (page 1)")
    public List<JobCount> employeesByJob() {
        return dashboardService.employeesByJob();
    }

    @GetMapping("/salary-growth")
    @Operation(summary = "Stacked area chart: cumulative salary by hire year for Finance, IT, Purchasing, Shipping, Sales (page 1)")
    public List<SalaryGrowthSeries> salaryGrowth() {
        return dashboardService.salaryGrowth();
    }

    @GetMapping("/salary-distribution")
    @Operation(summary = "Range chart: salary range of departments with more than 2 employees (page 1)")
    public List<SalaryDistribution> salaryDistribution() {
        return dashboardService.salaryDistribution();
    }

    @GetMapping("/drill-down")
    @Operation(summary = "Employee Drill Down (page 10): employees of a department or a job, paged")
    public PageResponse<DrillDownEmployee> drillDown(@ParameterObject PageQuery query,
                                                     @RequestParam(required = false) Integer departmentId,
                                                     @RequestParam(required = false) String jobId) {
        return drillDownService.find(query, departmentId, jobId);
    }
}
