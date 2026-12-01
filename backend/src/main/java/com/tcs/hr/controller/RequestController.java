package com.tcs.hr.controller;

import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.dto.RequestDto;
import com.tcs.hr.dto.RequestInput;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.service.RequestService;
import com.tcs.hr.workflow.WorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/requests")
// APEX: f101 P15 Requests and P16 Request Form, export/f101/readable/application/pages/p00015.yaml:3 and p00016.yaml:599–813.
// ASSUMPTION: A2, A7. EMPLOYEE is minimum authenticated role.
// APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
// APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
// APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
// APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
// APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
@Tag(name = "Requests", description = "Leave requests: pages 15 and 16")
public class RequestController {

    private final RequestService service;

    public RequestController(RequestService service) {
        this.service = service;
    }

    // APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
    @GetMapping
    @Operation(summary = "All requests (no owner filter), default sort requestId desc")
    public PageResponse<RequestDto> list(@ParameterObject PageQuery query,
            @RequestParam(required = false) List<String> status,
            @RequestParam(required = false) Integer employeeId,
            @RequestParam(required = false) String reason,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDateTo,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDateTo) {
        return service.list(query, status, employeeId, reason, startDateFrom, startDateTo, endDateFrom, endDateTo);
    }

    // APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
    @GetMapping("/{id}")
    public RequestDto get(@PathVariable Long id) {
        return service.get(id);
    }

    // APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
    @GetMapping("/{id}/history")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<WorkflowService.HistoryEntry> history(@PathVariable Long id) {
        return service.history(id);
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Save Only (submit=false, status Draft) or Submit Request (submit=true, starts the workflow)")
    public RequestDto create(@Valid @RequestBody RequestInput input,
            @RequestParam(defaultValue = "false") boolean submit, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.create(input, submit, user);
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Save or submit a Draft request; 409 when it is not Draft or the rowVersion is stale")
    public RequestDto update(@PathVariable Long id, @Valid @RequestBody RequestInput input,
            @RequestParam(defaultValue = "false") boolean submit, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.update(id, input, submit, user);
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete in any status; workflow instance and task are kept")
    public void delete(@PathVariable Long id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }
}
