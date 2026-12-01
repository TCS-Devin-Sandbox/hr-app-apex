package com.tcs.hr.controller;

import com.tcs.hr.dto.EmployeeBatchRequest;
import com.tcs.hr.dto.EmployeeBatchResponse;
import com.tcs.hr.dto.EmployeeDetailsDtos.ChainNode;
import com.tcs.hr.dto.EmployeeDetailsDtos.EmployeeDepartment;
import com.tcs.hr.dto.EmployeeDetailsDtos.HierarchyNode;
import com.tcs.hr.dto.EmployeeDetailsDtos.JobHistoryRow;
import com.tcs.hr.dto.EmployeeDto;
import com.tcs.hr.dto.EmployeeFilter;
import com.tcs.hr.dto.EmployeeGridRow;
import com.tcs.hr.dto.EmployeeRequest;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.service.EmployeeDetailsService;
import com.tcs.hr.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
// APEX: export/f101/readable/application/pages/p00002.yaml:3 and p00022.yaml:839
@RequestMapping("/api/employees")
@Tag(name = "Employees")
public class EmployeeController {

    private final EmployeeService service;
    private final EmployeeDetailsService details;

    EmployeeController(EmployeeService service, EmployeeDetailsService details) {
        this.service = service;
        this.details = details;
    }

    @GetMapping
    @Operation(summary = "Employees report (pages 2, 10, 22): search, column filters, sort, paging")
    public PageResponse<EmployeeDto> list(@ParameterObject PageQuery query, @ParameterObject EmployeeFilter filter) {
        return service.list(query, filter);
    }

    @PostMapping
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create an employee (page 3 CREATE); the id is generated")
    public EmployeeDto create(@Valid @RequestBody EmployeeRequest request) {
        return service.create(request);
    }

    @GetMapping("/{id}")
    @Operation(summary = "One employee (page 3 form, page 5 Details)")
    public EmployeeDto get(@PathVariable Integer id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Update an employee (page 3 SAVE); 409 when rowVersion is stale")
    public EmployeeDto update(@PathVariable Integer id, @Valid @RequestBody EmployeeRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Inline edit of one Quick Edit grid row (page 22 rules: trimmed text, laxer required columns)")
    public EmployeeDto inlineEdit(@PathVariable Integer id, @Valid @RequestBody EmployeeGridRow row) {
        return service.update(id, row);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an employee (page 3 DELETE); 409 when rowVersion is stale or the row is referenced")
    public void delete(@PathVariable Integer id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }

    @PostMapping("/batch")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Save the Quick Edit grid (page 22): created, updated and deleted rows in one transaction")
    public EmployeeBatchResponse batch(@Valid @RequestBody EmployeeBatchRequest request) {
        return service.batch(request);
    }

    @GetMapping("/hierarchy")
    @Operation(summary = "Manager tree (page 4): roots have no manager, siblings ordered by name")
    public List<HierarchyNode> hierarchy() {
        return details.hierarchy();
    }

    @GetMapping("/{id}/hierarchy")
    @Operation(summary = "Management chain of an employee (page 5 Hierarchy), top manager first")
    public List<ChainNode> managementChain(@PathVariable Integer id) {
        return details.managementChain(id);
    }

    @GetMapping("/{id}/department")
    @Operation(summary = "Department of an employee (page 5); 204 when the inner joins yield no row")
    public ResponseEntity<EmployeeDepartment> department(@PathVariable Integer id) {
        return details.department(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}/job-history")
    @Operation(summary = "Job history of an employee (page 5), newest first")
    public List<JobHistoryRow> jobHistory(@PathVariable Integer id) {
        return details.jobHistory(id);
    }
}
