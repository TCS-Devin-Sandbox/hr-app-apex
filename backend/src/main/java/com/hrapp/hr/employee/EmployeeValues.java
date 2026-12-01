package com.hrapp.hr.employee;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Column values of an EMPLOYEES row as sent by the form (p03) or by a grid row (p22). */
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
