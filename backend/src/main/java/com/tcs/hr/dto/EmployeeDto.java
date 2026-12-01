package com.tcs.hr.dto;

import com.tcs.hr.domain.Employee;
import com.tcs.hr.service.EmployeeLabels;
import com.tcs.hr.support.RowVersion;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * An EMPLOYEES row with the display values of its LOV columns (DEPARTMENTS, JOBS, MANAGERS) and
 * the checksum for the lost-update check (U6).
 */
// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P3 Initialize form Employee Form, export/f101/readable/application/pages/p00003.yaml:962.
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
public record EmployeeDto(
        Integer employeeId,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        LocalDate hireDate,
        String jobId,
        String jobTitle,
        BigDecimal salary,
        BigDecimal commissionPct,
        Integer managerId,
        String managerName,
        Integer departmentId,
        String departmentName,
        String rowVersion) {

    // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
    public static EmployeeDto of(Employee e, EmployeeLabels labels) {
        return new EmployeeDto(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(), e.getPhoneNumber(),
                e.getHireDate(), e.getJobId(), labels.jobTitle(e.getJobId()), e.getSalary(), e.getCommissionPct(),
                e.getManagerId(), labels.employeeName(e.getManagerId()), e.getDepartmentId(),
                labels.departmentName(e.getDepartmentId()), rowVersion(e));
    }

    // APEX: f101 P3 Employee Form prevent-lost-updates, export/f101/readable/application/pages/p00003.yaml:985.
    public static String rowVersion(Employee e) {
        return RowVersion.of(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(), e.getPhoneNumber(),
                e.getHireDate(), e.getJobId(), e.getSalary(), e.getCommissionPct(), e.getManagerId(), e.getDepartmentId());
    }
}
