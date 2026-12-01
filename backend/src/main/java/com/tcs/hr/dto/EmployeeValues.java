package com.tcs.hr.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Column values of an EMPLOYEES row as sent by the form (p03) or by a grid row (p22). */
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
public interface EmployeeValues {
    String firstName();

    String lastName();

    String email();

    String phoneNumber();

    LocalDate hireDate();

    String jobId();

    BigDecimal salary();

    BigDecimal commissionPct();

    Integer managerId();

    Integer departmentId();

    String rowVersion();
}
