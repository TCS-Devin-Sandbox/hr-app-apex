package com.hrapp.hr.employee;

import com.hrapp.hr.support.HrText;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Body of the Employee Form (page 3). Required items and maximum lengths are those of the page:
 * first name, department and salary are required here although the table allows NULL. Text is
 * not trimmed; an empty string is NULL (Oracle). No format check on the email (item subtype Text).
 */
public record EmployeeRequest(
        @NotNull @Size(max = 20) String firstName,
        @NotNull @Size(max = 25) String lastName,
        @NotNull @Size(max = 25) String email,
        @Size(max = 20) String phoneNumber,
        @NotNull LocalDate hireDate,
        @NotNull String jobId,
        @NotNull BigDecimal salary,
        BigDecimal commissionPct,
        Integer managerId,
        @NotNull Integer departmentId,
        @Schema(description = "Row checksum from the last read; required on PUT, ignored on POST") String rowVersion)
        implements EmployeeValues {

    public EmployeeRequest {
        firstName = HrText.emptyToNull(firstName);
        lastName = HrText.emptyToNull(lastName);
        email = HrText.emptyToNull(email);
        phoneNumber = HrText.emptyToNull(phoneNumber);
        jobId = HrText.emptyToNull(jobId);
    }
}
