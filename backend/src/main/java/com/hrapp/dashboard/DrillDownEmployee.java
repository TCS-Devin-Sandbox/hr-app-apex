package com.hrapp.dashboard;

import com.hrapp.domain.entity.Employee;

import java.time.LocalDate;

/** Row of the Employee Drill Down report (page 10): the displayed columns plus the key. */
public record DrillDownEmployee(Integer employeeId, String firstName, String lastName, Integer departmentId,
                                String departmentName, String jobId, String jobTitle, String email, LocalDate hireDate) {

    static DrillDownEmployee from(Employee e) {
        return new DrillDownEmployee(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getDepartmentId(),
                e.getDepartment() == null ? null : e.getDepartment().getDepartmentName(),
                e.getJobId(), e.getJob() == null ? null : e.getJob().getJobTitle(), e.getEmail(), e.getHireDate());
    }
}
