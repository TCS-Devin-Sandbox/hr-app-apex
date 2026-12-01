package com.tcs.hr.dto;

import com.tcs.hr.domain.Employee;

import java.time.LocalDate;

/** Row of the Employee Drill Down report (page 10): the displayed columns plus the key. */
// APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
public record DrillDownEmployee(Integer employeeId, String firstName, String lastName, Integer departmentId,
                                String departmentName, String jobId, String jobTitle, String email, LocalDate hireDate) {

    // APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
    public static DrillDownEmployee from(Employee e) {
        return new DrillDownEmployee(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getDepartmentId(),
                e.getDepartment() == null ? null : e.getDepartment().getDepartmentName(),
                e.getJobId(), e.getJob() == null ? null : e.getJob().getJobTitle(), e.getEmail(), e.getHireDate());
    }
}
