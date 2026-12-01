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
@RestController
// APEX: export/f101/readable/application/pages/p00018.yaml:3 and p00019.yaml:3
@RequestMapping("/api/workflows")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Workflows", description = "Workflow instances and audit: pages 18 and 19")
public class WorkflowController {

    private final WorkflowConsoleService service;

    public WorkflowController(WorkflowConsoleService service) {
        this.service = service;
    }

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

    @GetMapping("/{id}")
    @Operation(summary = "Instance with activities, variables, parameters and history")
    public WorkflowDetailDto get(@PathVariable Long id) {
        return service.get(id);
    }

    @GetMapping("/{id}/activities/{activityId}/audit")
    public List<AuditDto> activityAudit(@PathVariable Long id, @PathVariable Long activityId) {
        return service.activityAudit(id, activityId);
    }

    @PostMapping("/{id}/suspend")
    public WorkflowActionResult suspend(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.suspend(id, user);
    }

    @PostMapping("/{id}/resume")
    public WorkflowActionResult resume(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.resume(id, user);
    }

    @PostMapping("/{id}/terminate")
    public WorkflowActionResult terminate(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.terminate(id, user);
    }

    @PostMapping("/{id}/retry")
    public WorkflowActionResult retry(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.retry(id, user);
    }

    @PutMapping("/{id}/variables/{staticId}")
    public VariableDto updateVariable(@PathVariable Long id, @PathVariable String staticId,
            @Valid @RequestBody VariableInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.updateVariable(id, staticId, input.value(), user);
    }
}
