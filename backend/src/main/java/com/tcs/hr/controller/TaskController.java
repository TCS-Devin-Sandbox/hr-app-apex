package com.tcs.hr.controller;

import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.dto.TaskDtos.CommentDto;
import com.tcs.hr.dto.TaskDtos.CommentInput;
import com.tcs.hr.dto.TaskDtos.DelegateDto;
import com.tcs.hr.dto.TaskDtos.DelegateInput;
import com.tcs.hr.dto.TaskDtos.DueDateInput;
import com.tcs.hr.dto.TaskDtos.HistoryDto;
import com.tcs.hr.dto.TaskDtos.InformationInput;
import com.tcs.hr.dto.TaskDtos.InviteParticipantInput;
import com.tcs.hr.dto.TaskDtos.RemoveParticipantInput;
import com.tcs.hr.dto.TaskDtos.PriorityInput;
import com.tcs.hr.dto.TaskDtos.TaskActionResult;
import com.tcs.hr.dto.TaskDtos.TaskDetailDto;
import com.tcs.hr.dto.TaskDtos.TaskDto;
import com.tcs.hr.dto.TaskDtos.UpdateParameterInput;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Roles per DISCOVERY 5.3 / 12.4 and P7 operation gates. */
@RestController
// APEX: export/f101/readable/application/pages/p00007.yaml:3 and p00021.yaml:3
@RequestMapping("/api/tasks")
@Tag(name = "Tasks", description = "Approval tasks: pages 21 and 7")
public class TaskController {

    private static final String MANAGER = "hasRole('MANAGER')";
    private static final String ADMIN = "hasRole('ADMIN')";

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Task list; default sort priority asc, dueOn asc (\"Due Date\"); sort=createdOn,desc for \"Create Date\"")
    public PageResponse<TaskDto> list(@ParameterObject PageQuery query, @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) List<String> state,
            @RequestParam(required = false) List<Integer> priority,
            @RequestParam(required = false) List<String> outcome,
            @RequestParam(required = false) List<String> initiator,
            @RequestParam(required = false) List<String> type,
            @RequestParam(required = false) List<String> category,
            @RequestParam(required = false) String actualOwner,
            @RequestParam(required = false) Long requestId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime createdFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime createdTo,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dueFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dueTo) {
        return service.list(query, user, state, priority, outcome, initiator, type, category, actualOwner, requestId,
                createdFrom, createdTo, dueFrom, dueTo);
    }

    @GetMapping("/{id}")
    public TaskDetailDto get(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.get(id, user);
    }

    @PostMapping("/{id}/claim")
    @PreAuthorize(MANAGER)
    public TaskActionResult claim(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.claim(id, user);
    }

    @PostMapping("/{id}/release")
    @PreAuthorize(MANAGER)
    public TaskActionResult release(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.release(id, user);
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Approve (claims an unassigned task automatically); the request becomes Approved")
    public TaskActionResult approve(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.approve(id, user);
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Reject (claims an unassigned task automatically); the request becomes Rejected")
    public TaskActionResult reject(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.reject(id, user);
    }

    @PostMapping("/{id}/delegate")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Delegate: MANAGER own task, ADMIN any open task")
    public TaskActionResult delegate(@PathVariable Long id, @Valid @RequestBody DelegateInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.delegate(id, input.newOwner(), user);
    }

    @PostMapping("/{id}/priority")
    @PreAuthorize(ADMIN)
    public TaskActionResult priority(@PathVariable Long id, @Valid @RequestBody PriorityInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.setPriority(id, input.priority(), user);
    }

    @PostMapping("/{id}/due-date")
    @PreAuthorize(ADMIN)
    public TaskActionResult dueDate(@PathVariable Long id, @Valid @RequestBody DueDateInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.setDueDate(id, input.dueOn(), user);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize(ADMIN)
    public TaskActionResult cancel(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.cancel(id, user);
    }

    @PostMapping("/{id}/request-information")
    @PreAuthorize(MANAGER)
    public TaskActionResult requestInformation(@PathVariable Long id,
            @Valid @RequestBody(required = false) InformationInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.requestInformation(id, input == null ? null : input.text(), user);
    }

    @PostMapping("/{id}/submit-information")
    public TaskActionResult submitInformation(@PathVariable Long id,
            @Valid @RequestBody(required = false) InformationInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.submitInformation(id, input == null ? null : input.text(), user);
    }

    @PostMapping("/{id}/invite-participant")
    @PreAuthorize(ADMIN)
    public TaskActionResult inviteParticipant(@PathVariable Long id, @Valid @RequestBody InviteParticipantInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.changeParticipant(id, input.newPotentialOwner(), true, user);
    }

    @PostMapping("/{id}/remove-participant")
    @PreAuthorize(ADMIN)
    public TaskActionResult removeParticipant(@PathVariable Long id, @Valid @RequestBody RemoveParticipantInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.changeParticipant(id, input.potentialOwner(), false, user);
    }

    @PostMapping("/{id}/update-parameter")
    @PreAuthorize(MANAGER)
    public TaskActionResult updateParameter(@PathVariable Long id, @Valid @RequestBody UpdateParameterInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.updateParameter(id, input.parameter(), input.newValue(), user);
    }

    @GetMapping("/{id}/comments")
    public List<CommentDto> comments(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.comments(id, user);
    }

    @PostMapping("/{id}/comments")
    @PreAuthorize(MANAGER)
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto addComment(@PathVariable Long id, @Valid @RequestBody CommentInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.addComment(id, input.text(), user);
    }

    @GetMapping("/{id}/history")
    @PreAuthorize(MANAGER)
    public List<HistoryDto> history(@PathVariable Long id) {
        return service.history(id);
    }

    @GetMapping("/{id}/delegates")
    @PreAuthorize(MANAGER)
    public List<DelegateDto> delegates(@PathVariable Long id) {
        return service.delegates(id);
    }
}
