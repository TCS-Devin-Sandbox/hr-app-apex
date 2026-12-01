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

// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P3 Initialize form Employee Form, export/f101/readable/application/pages/p00003.yaml:962.
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
// APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
// APEX: f101 P5 Hierarchy region, export/f101/readable/application/pages/p00005.yaml:1268.
// APEX: f101 P5 Department region, export/f101/readable/application/pages/p00005.yaml:876.
// APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
@RestController
@RequestMapping("/api/employees")
@Tag(name = "Employees")
public class EmployeeController {

    private final EmployeeService service;
    private final EmployeeDetailsService details;

    EmployeeController(EmployeeService service, EmployeeDetailsService details) {
        this.service = service;
        this.details = details;
    }

    // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
    @GetMapping
    @Operation(summary = "Employees report (pages 2, 10, 22): search, column filters, sort, paging")
    public PageResponse<EmployeeDto> list(@ParameterObject PageQuery query, @ParameterObject EmployeeFilter filter) {
        return service.list(query, filter);
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    @PostMapping
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create an employee (page 3 CREATE); the id is generated")
    public EmployeeDto create(@Valid @RequestBody EmployeeRequest request) {
        return service.create(request);
    }

    // APEX: f101 P3 Initialize form Employee Form, export/f101/readable/application/pages/p00003.yaml:962.
    @GetMapping("/{id}")
    @Operation(summary = "One employee (page 3 form, page 5 Details)")
    public EmployeeDto get(@PathVariable Integer id) {
        return service.get(id);
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    @PutMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Update an employee (page 3 SAVE); 409 when rowVersion is stale")
    public EmployeeDto update(@PathVariable Integer id, @Valid @RequestBody EmployeeRequest request) {
        return service.update(id, request);
    }

    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    @PatchMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Inline edit of one Quick Edit grid row (page 22 rules: trimmed text, laxer required columns)")
    public EmployeeDto inlineEdit(@PathVariable Integer id, @Valid @RequestBody EmployeeGridRow row) {
        return service.update(id, row);
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an employee (page 3 DELETE); 409 when rowVersion is stale or the row is referenced")
    public void delete(@PathVariable Integer id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }

    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    @PostMapping("/batch")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Save the Quick Edit grid (page 22): created, updated and deleted rows in one transaction")
    public EmployeeBatchResponse batch(@Valid @RequestBody EmployeeBatchRequest request) {
        return service.batch(request);
    }

    // APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
    @GetMapping("/hierarchy")
    @Operation(summary = "Manager tree (page 4): roots have no manager, siblings ordered by name")
    public List<HierarchyNode> hierarchy() {
        return details.hierarchy();
    }

    // APEX: f101 P5 Hierarchy region, export/f101/readable/application/pages/p00005.yaml:1268.
    @GetMapping("/{id}/hierarchy")
    @Operation(summary = "Management chain of an employee (page 5 Hierarchy), top manager first")
    public List<ChainNode> managementChain(@PathVariable Integer id) {
        return details.managementChain(id);
    }

    // APEX: f101 P5 Department region, export/f101/readable/application/pages/p00005.yaml:876.
    @GetMapping("/{id}/department")
    @Operation(summary = "Department of an employee (page 5); 204 when the inner joins yield no row")
    public ResponseEntity<EmployeeDepartment> department(@PathVariable Integer id) {
        return details.department(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    // APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
    @GetMapping("/{id}/job-history")
    @Operation(summary = "Job history of an employee (page 5), newest first")
    public List<JobHistoryRow> jobHistory(@PathVariable Integer id) {
        return details.jobHistory(id);
    }
}
