package com.tcs.hr.controller;

import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.dto.WorkflowDtos.AuditDto;
import com.tcs.hr.dto.WorkflowDtos.VariableDto;
import com.tcs.hr.dto.WorkflowDtos.VariableInput;
import com.tcs.hr.dto.WorkflowDtos.WorkflowActionResult;
import com.tcs.hr.dto.WorkflowDtos.WorkflowDetailDto;
import com.tcs.hr.dto.WorkflowDtos.WorkflowDto;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.workflow.WorkflowConsoleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Workflow console; ADMIN only (DISCOVERY 5.3, S5, S6). */
// APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
// APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
// APEX: f101 P19 Update Variable process, export/f101/readable/application/pages/p00019.yaml:2081.
// APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
// APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
// APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
// APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
@RestController
@RequestMapping("/api/workflows")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Workflows", description = "Workflow instances and audit: pages 18 and 19")
public class WorkflowController {

    private final WorkflowConsoleService service;

    public WorkflowController(WorkflowConsoleService service) {
        this.service = service;
    }

    // APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
    @GetMapping
    @Operation(summary = "All workflow instances; default sort lastUpdatedOn desc")
    public PageResponse<WorkflowDto> list(@ParameterObject PageQuery query,
            @RequestParam(required = false) List<String> state,
            @RequestParam(required = false) List<String> initiator,
            @RequestParam(required = false) List<String> type,
            @RequestParam(required = false) Long requestId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime createdFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime createdTo) {
        return service.list(query, state, initiator, type, requestId, createdFrom, createdTo);
    }

    // APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
    @GetMapping("/{id}")
    @Operation(summary = "Instance with activities, variables, parameters and history")
    public WorkflowDetailDto get(@PathVariable Long id) {
        return service.get(id);
    }

    // APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
    @GetMapping("/{id}/activities/{activityId}/audit")
    public List<AuditDto> activityAudit(@PathVariable Long id, @PathVariable Long activityId) {
        return service.activityAudit(id, activityId);
    }

    // APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
    @PostMapping("/{id}/suspend")
    public WorkflowActionResult suspend(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.suspend(id, user);
    }

    // APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
    @PostMapping("/{id}/resume")
    public WorkflowActionResult resume(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.resume(id, user);
    }

    // APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
    @PostMapping("/{id}/terminate")
    public WorkflowActionResult terminate(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.terminate(id, user);
    }

    // APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
    @PostMapping("/{id}/retry")
    public WorkflowActionResult retry(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.retry(id, user);
    }

    // APEX: f101 P19 Update Variable process, export/f101/readable/application/pages/p00019.yaml:2081.
    @PutMapping("/{id}/variables/{staticId}")
    public VariableDto updateVariable(@PathVariable Long id, @PathVariable String staticId,
            @Valid @RequestBody VariableInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.updateVariable(id, staticId, input.value(), user);
    }
}
