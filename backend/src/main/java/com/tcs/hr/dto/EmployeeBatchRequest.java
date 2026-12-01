package com.tcs.hr.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/** Save of the Quick Edit grid (page 22): the created, modified and deleted rows in one request. */
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
public record EmployeeBatchRequest(
        List<@NotNull @Valid EmployeeGridRow> created,
        List<@NotNull @Valid EmployeeGridRow> updated,
        List<@NotNull @Valid DeletedRow> deleted) {

    public EmployeeBatchRequest {
        created = created == null ? List.of() : created;
        updated = updated == null ? List.of() : updated;
        deleted = deleted == null ? List.of() : deleted;
    }

    public record DeletedRow(@NotNull Integer employeeId, String rowVersion) {
    }
}
