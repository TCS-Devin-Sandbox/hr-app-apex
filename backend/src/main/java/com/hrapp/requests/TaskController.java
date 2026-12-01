package com.hrapp.requests;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.requests.TaskDtos.CommentDto;
import com.hrapp.requests.TaskDtos.CommentInput;
import com.hrapp.requests.TaskDtos.DelegateDto;
import com.hrapp.requests.TaskDtos.DelegateInput;
import com.hrapp.requests.TaskDtos.DueDateInput;
import com.hrapp.requests.TaskDtos.HistoryDto;
import com.hrapp.requests.TaskDtos.PriorityInput;
import com.hrapp.requests.TaskDtos.TaskActionResult;
import com.hrapp.requests.TaskDtos.TaskDetailDto;
import com.hrapp.requests.TaskDtos.TaskDto;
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

/** Roles per DISCOVERY 5.3 / 12.4: list for all (EMPLOYEE gets no rows), the rest MANAGER, administrative operations ADMIN. */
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
    @PreAuthorize(MANAGER)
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

    @GetMapping("/{id}/comments")
    @PreAuthorize(MANAGER)
    public List<CommentDto> comments(@PathVariable Long id) {
        return service.comments(id);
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
