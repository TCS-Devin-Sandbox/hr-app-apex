package com.hrapp.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * Body of the request form (page 16). The four items are required; nothing else is validated
 * in the legacy form: no "end on or after start" rule and a free choice of the employee.
 *
 * @param rowVersion required on update (value of {@link RequestDto#rowVersion()}), ignored on create
 */
public record RequestInput(
        @NotNull(message = "Employee must have some value.") Integer employeeId,
        @NotBlank(message = "Reason must have some value.") @Size(max = 50) String reason,
        @NotNull(message = "Start Date must have some value.") LocalDate startDate,
        @NotNull(message = "End Date must have some value.") LocalDate endDate,
        String rowVersion) {
}
