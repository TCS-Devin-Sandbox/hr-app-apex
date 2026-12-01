package com.tcs.hr.dto;

import java.util.List;

/** Result of a grid save: the rows as stored (with generated ids and new checksums). */
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
public record EmployeeBatchResponse(List<EmployeeDto> created, List<EmployeeDto> updated, List<Integer> deleted) {
}
