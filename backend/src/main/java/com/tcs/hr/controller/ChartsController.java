package com.tcs.hr.controller;

import com.tcs.hr.dto.DashboardDtos.JobAverageSalary;
import com.tcs.hr.dto.DashboardDtos.JobEmployeeCount;
import com.tcs.hr.dto.DashboardDtos.JobSalaryRange;
import com.tcs.hr.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
// APEX: export/f101/readable/application/pages/p00009.yaml:3
@RequestMapping("/api/charts")
@Tag(name = "Charts")
public class ChartsController {

    private final DashboardService dashboardService;

    public ChartsController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/employees-by-job")
    @Operation(summary = "Pie chart: employee count per job title (page 9)")
    public List<JobEmployeeCount> employeesByJob() {
        return dashboardService.chartEmployeesByJob();
    }

    @GetMapping("/average-salary-by-job")
    @Operation(summary = "Bar chart: average salary per job title (page 9)")
    public List<JobAverageSalary> averageSalaryByJob() {
        return dashboardService.chartAverageSalaryByJob();
    }

    @GetMapping("/salary-range-by-job")
    @Operation(summary = "Line and range charts: salary band of each job from JOBS (page 9)")
    public List<JobSalaryRange> salaryRangeByJob() {
        return dashboardService.chartSalaryRangeByJob();
    }
}
