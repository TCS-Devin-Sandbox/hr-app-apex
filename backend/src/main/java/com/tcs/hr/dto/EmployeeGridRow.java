package com.tcs.hr.dto;

import static com.tcs.hr.exception.ApexMessages.REQUIRED_SUFFIX;

import com.tcs.hr.support.HrText;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * APEX: f101 P22 Quick Edit interactive grid, export/f101/readable/application/pages/p00022.yaml:325–555.
 * The grid is laxer than the form: only
 * last name, job, hire date and email are required. Text columns are trimmed ("trim both").
 */
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
public record EmployeeGridRow(
        @Schema(description = "Created row: optional explicit id (D5); empty = generated. Updated row: the row to change")
        Integer employeeId,
        @Size(max = 20) String firstName,
        // ASSUMPTION: A21 (APEX built-in APEX.PAGE_ITEM_IS_REQUIRED default; not in export)
        @NotNull(message = "Last Name" + REQUIRED_SUFFIX) @Size(max = 25) String lastName,
        @NotNull(message = "Email" + REQUIRED_SUFFIX) @Size(max = 25) String email,
        @Size(max = 20) String phoneNumber,
        @NotNull(message = "Hire Date" + REQUIRED_SUFFIX) LocalDate hireDate,
        @NotNull(message = "Job" + REQUIRED_SUFFIX) String jobId,
        BigDecimal salary,
        BigDecimal commissionPct,
        Integer managerId,
        Integer departmentId,
        @Schema(description = "Row checksum from the last read; required for updated rows") String rowVersion)
        implements EmployeeValues {

    public EmployeeGridRow {
        firstName = HrText.trimToNull(firstName);
        lastName = HrText.trimToNull(lastName);
        email = HrText.trimToNull(email);
        phoneNumber = HrText.trimToNull(phoneNumber);
        jobId = HrText.emptyToNull(jobId);
    }
}
