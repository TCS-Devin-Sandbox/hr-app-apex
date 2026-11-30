package com.hrapp.hr.employee;

import java.util.List;

/** Result of a grid save: the rows as stored (with generated ids and new checksums). */
public record EmployeeBatchResponse(List<EmployeeDto> created, List<EmployeeDto> updated, List<Integer> deleted) {
}
