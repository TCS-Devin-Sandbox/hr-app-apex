package com.hrapp.hr.employee;

import com.hrapp.hr.support.HrText;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * One row of the Quick Edit interactive grid (page 22). The grid is laxer than the form: only
 * last name, job, hire date and email are required. Text columns are trimmed ("trim both").
 */
public record EmployeeGridRow(
        @Schema(description = "Created row: optional explicit id (D5); empty = generated. Updated row: the row to change")
        Integer employeeId,
        @Size(max = 20) String firstName,
        @NotNull @Size(max = 25) String lastName,
        @NotNull @Size(max = 25) String email,
        @Size(max = 20) String phoneNumber,
        @NotNull LocalDate hireDate,
        @NotNull String jobId,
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
