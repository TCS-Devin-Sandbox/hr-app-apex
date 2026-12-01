package com.hrapp.requests;

import static com.hrapp.common.error.ApexMessages.REQUIRED_SUFFIX;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

/**
 * APEX: f101 P16 Request Form, export/f101/readable/application/pages/p00016.yaml:184–421.
 * The four items are required; nothing else is validated
 * in the legacy form: no "end on or after start" rule and a free choice of the employee.
 *
 * @param rowVersion required on update (value of {@link RequestDto#rowVersion()}), ignored on create
 */
public record RequestInput(
        // ASSUMPTION: A21 (APEX built-in APEX.PAGE_ITEM_IS_REQUIRED default; not in export)
        @NotNull(message = "Employee" + REQUIRED_SUFFIX) Integer employeeId,
        @NotBlank(message = "Reason" + REQUIRED_SUFFIX) String reason,
        @NotNull(message = "Start Date" + REQUIRED_SUFFIX) LocalDate startDate,
        @NotNull(message = "End Date" + REQUIRED_SUFFIX) LocalDate endDate,
        String rowVersion) {
}
