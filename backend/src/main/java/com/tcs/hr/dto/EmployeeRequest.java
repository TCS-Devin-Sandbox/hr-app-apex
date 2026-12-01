package com.tcs.hr.dto;

import static com.tcs.hr.exception.ApexMessages.REQUIRED_SUFFIX;

import com.tcs.hr.support.HrText;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * APEX: f101 P3 Employee Form, export/f101/readable/application/pages/p00003.yaml:184–778.
 * Required items and maximum lengths are those of the page:
 * first name, department and salary are required here although the table allows NULL. Text is
 * not trimmed; an empty string is NULL (Oracle). No format check on the email (item subtype Text).
 */
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
public record EmployeeRequest(
        // ASSUMPTION: A20. P3 requires first name, salary and department; P22 does not.
        // ASSUMPTION: A21 (APEX built-in APEX.PAGE_ITEM_IS_REQUIRED default; not in export)
        @NotNull(message = "First Name" + REQUIRED_SUFFIX) @Size(max = 20) String firstName,
        @NotNull(message = "Last Name" + REQUIRED_SUFFIX) @Size(max = 25) String lastName,
        @NotNull(message = "Email" + REQUIRED_SUFFIX) @Size(max = 25) String email,
        @Size(max = 20) String phoneNumber,
        @NotNull(message = "Hire Date" + REQUIRED_SUFFIX) LocalDate hireDate,
        @NotNull(message = "Job" + REQUIRED_SUFFIX) String jobId,
        @NotNull(message = "Salary" + REQUIRED_SUFFIX) BigDecimal salary,
        BigDecimal commissionPct,
        Integer managerId,
        @NotNull(message = "Department" + REQUIRED_SUFFIX) Integer departmentId,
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
