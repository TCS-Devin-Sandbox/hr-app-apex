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

    public static EmployeeDto of(Employee e, EmployeeLabels labels) {
        return new EmployeeDto(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(), e.getPhoneNumber(),
                e.getHireDate(), e.getJobId(), labels.jobTitle(e.getJobId()), e.getSalary(), e.getCommissionPct(),
                e.getManagerId(), labels.employeeName(e.getManagerId()), e.getDepartmentId(),
                labels.departmentName(e.getDepartmentId()), rowVersion(e));
    }

    public static String rowVersion(Employee e) {
        return RowVersion.of(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(), e.getPhoneNumber(),
                e.getHireDate(), e.getJobId(), e.getSalary(), e.getCommissionPct(), e.getManagerId(), e.getDepartmentId());
    }
}
