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

    // APEX: f101 P21 Page Requires Authentication and My Tasks - Report, export/f101/readable/application/pages/p00021.yaml:23,924–936.
    @GetMapping
    @PreAuthorize("isAuthenticated()")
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

    // APEX: f101 P7 authenticated Subject region (SINGLE_TASK), export/f101/readable/application/pages/p00007.yaml:26,37–72.
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public TaskDetailDto get(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.get(id, user);
    }

    // APEX: f101 P7 Claim, export/f101/readable/application/pages/p00007.yaml:3487–3489,4090–4112.
    @PostMapping("/{id}/claim")
    @PreAuthorize(MANAGER)
    public TaskActionResult claim(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.claim(id, user);
    }

    // APEX: f101 P7 Release, export/f101/readable/application/pages/p00007.yaml:2751–2753,4165–4190.
    @PostMapping("/{id}/release")
    @PreAuthorize(MANAGER)
    public TaskActionResult release(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.release(id, user);
    }

    // APEX: f101 P7 Approve, export/f101/readable/application/pages/p00007.yaml:3567–3569,4113–4138.
    @PostMapping("/{id}/approve")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Approve (claims an unassigned task automatically); the request becomes Approved")
    public TaskActionResult approve(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.approve(id, user);
    }

    // APEX: f101 P7 Reject, export/f101/readable/application/pages/p00007.yaml:3527–3529,4139–4164.
    @PostMapping("/{id}/reject")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Reject (claims an unassigned task automatically); the request becomes Rejected")
    public TaskActionResult reject(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.reject(id, user);
    }

    // APEX: f101 P7 Delegate, export/f101/readable/application/pages/p00007.yaml:2790–2792,4191–4217.
    @PostMapping("/{id}/delegate")
    @PreAuthorize(MANAGER)
    @Operation(summary = "Delegate: MANAGER own task, ADMIN any open task")
    public TaskActionResult delegate(@PathVariable Long id, @Valid @RequestBody DelegateInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.delegate(id, input.newOwner(), user);
    }

    // APEX: f101 P7 Set Priority, export/f101/readable/application/pages/p00007.yaml:2829–2831,4218–4244.
    @PostMapping("/{id}/priority")
    @PreAuthorize(ADMIN)
    public TaskActionResult priority(@PathVariable Long id, @Valid @RequestBody PriorityInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.setPriority(id, input.priority(), user);
    }

    // APEX: f101 P7 Set Due Date, export/f101/readable/application/pages/p00007.yaml:2868–2870,4245–4271.
    @PostMapping("/{id}/due-date")
    @PreAuthorize(ADMIN)
    public TaskActionResult dueDate(@PathVariable Long id, @Valid @RequestBody DueDateInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.setDueDate(id, input.dueOn(), user);
    }

    // APEX: f101 P7 Cancel, export/f101/readable/application/pages/p00007.yaml:3063–3065,4380–4405.
    @PostMapping("/{id}/cancel")
    @PreAuthorize(ADMIN)
    public TaskActionResult cancel(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.cancel(id, user);
    }

    // APEX: f101 P7 Request Information, export/f101/readable/application/pages/p00007.yaml:2907–2909,4272–4297.
    @PostMapping("/{id}/request-information")
    @PreAuthorize(MANAGER)
    public TaskActionResult requestInformation(@PathVariable Long id,
            @Valid @RequestBody(required = false) InformationInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.requestInformation(id, input == null ? null : input.text(), user);
    }

    // APEX: f101 P7 Submit Information is_allowed, export/f101/readable/application/pages/p00007.yaml:2937–2948.
    @PostMapping("/{id}/submit-information")
    @PreAuthorize("isAuthenticated()")
    public TaskActionResult submitInformation(@PathVariable Long id,
            @Valid @RequestBody(required = false) InformationInput input, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.submitInformation(id, input == null ? null : input.text(), user);
    }

    // APEX: f101 P7 Invite Participant, export/f101/readable/application/pages/p00007.yaml:2985–2987,4326–4352.
    @PostMapping("/{id}/invite-participant")
    @PreAuthorize(ADMIN)
    public TaskActionResult inviteParticipant(@PathVariable Long id, @Valid @RequestBody InviteParticipantInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.changeParticipant(id, input.newPotentialOwner(), true, user);
    }

    // APEX: f101 P7 Remove Participant, export/f101/readable/application/pages/p00007.yaml:3024–3026,4353–4379.
    @PostMapping("/{id}/remove-participant")
    @PreAuthorize(ADMIN)
    public TaskActionResult removeParticipant(@PathVariable Long id, @Valid @RequestBody RemoveParticipantInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.changeParticipant(id, input.potentialOwner(), false, user);
    }

    // APEX: f101 P7 Update Parameter, export/f101/readable/application/pages/p00007.yaml:3144–3146,4432–4459.
    @PostMapping("/{id}/update-parameter")
    @PreAuthorize(MANAGER)
    public TaskActionResult updateParameter(@PathVariable Long id, @Valid @RequestBody UpdateParameterInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.updateParameter(id, input.parameter(), input.newValue(), user);
    }

    // APEX: f101 P7 Comments / authenticated task detail, export/f101/readable/application/pages/p00007.yaml:37–72,1108.
    @GetMapping("/{id}/comments")
    @PreAuthorize("isAuthenticated()")
    public List<CommentDto> comments(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.comments(id, user);
    }

    // APEX: f101 P7 Add Comment, export/f101/readable/application/pages/p00007.yaml:3914–3955.
    @PostMapping("/{id}/comments")
    @PreAuthorize(MANAGER)
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto addComment(@PathVariable Long id, @Valid @RequestBody CommentInput input,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return service.addComment(id, input.text(), user);
    }

    // APEX: f101 P7 History, export/f101/readable/application/pages/p00007.yaml:1650–1667.
    @GetMapping("/{id}/history")
    @PreAuthorize(MANAGER)
    public List<HistoryDto> history(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.history(id, user);
    }

    // APEX: f101 P7 Delegate LOV, export/f101/readable/application/pages/p00007.yaml:2021–2025.
    @GetMapping("/{id}/delegates")
    @PreAuthorize(MANAGER)
    public List<DelegateDto> delegates(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.delegates(id, user);
    }
}
