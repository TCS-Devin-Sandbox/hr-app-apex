package com.tcs.hr.dto;

import com.tcs.hr.domain.JobDetailsView;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Read models of Job Titles (page 8); the page is read-only. */
// APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
// APEX: f101 P8 Current Employees grid, export/f101/readable/application/pages/p00008.yaml:81.
// APEX: f101 P8 Past Employees grid, export/f101/readable/application/pages/p00008.yaml:1109.
public final class JobDtos {

    private JobDtos() {
    }

    /** Row of the master grid (view JOB_DETAILS_VIEW). */
    public record JobDto(String jobId, String jobTitle, Long currentEmployees, Long pastEmployees, BigDecimal minSalary,
                         BigDecimal avgSalary, BigDecimal maxSalary) {

        // APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
        public static JobDto from(JobDetailsView v) {
            return new JobDto(v.getJobId(), v.getJobTitle(), v.getCurrentEmployees(), v.getPastEmployees(),
                    v.getMinSalary(), v.getAvgSalary(), v.getMaxSalary());
        }
    }

    /** Row of the Current Employees detail grid. */
    public record CurrentEmployee(Integer employeeId, String firstName, String lastName, String email, String jobId,
                                  BigDecimal salary, LocalDate hireDate) {
    }

    /** Row of the Past Employees detail grid: one row per job history entry. */
    public record PastEmployee(Integer employeeId, String firstName, String lastName, String email, String jobId,
                               LocalDate startDate, LocalDate endDate) {
    }
}
