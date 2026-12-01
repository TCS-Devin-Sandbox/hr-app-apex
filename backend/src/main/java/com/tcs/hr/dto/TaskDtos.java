package com.tcs.hr.dto;

import com.tcs.hr.domain.Task;
import com.tcs.hr.domain.TaskComment;
import com.tcs.hr.domain.TaskHistory;
import com.tcs.hr.domain.TaskParameter;
import com.tcs.hr.workflow.TaskOperation;
import com.tcs.hr.workflow.TaskPolicy;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/** DTOs of pages 21 (Tasks) and 7 (Task Details). */
// APEX: f101 P7 Subject region, export/f101/readable/application/pages/p00007.yaml:43.
// APEX: f101 P21 My Tasks - Report, export/f101/readable/application/pages/p00021.yaml:923.
public final class TaskDtos {

    private TaskDtos() {
    }

    /** APEX 24.1 priority labels (W13). */
    // APEX: f101 P7 Priority LOV, export/f101/readable/application/pages/p00007.yaml:2090.
    static String priorityLabel(int priority) {
        return switch (priority) {
            case 1 -> "Urgent";
            case 2 -> "High";
            case 3 -> "Medium";
            case 4 -> "Low";
            case 5 -> "Lowest";
            default -> String.valueOf(priority);
        };
    }

    static String initcap(String code) {
        return code == null || code.isEmpty() ? code : code.charAt(0) + code.substring(1).toLowerCase();
    }

    /**
     * @param stateLabel        badge text: Unassigned, Assigned, Completed, Cancelled
     * @param completed         IS_COMPLETED of the card template
     * @param allowedOperations what the caller may do now; the legacy list shows Approve / Reject for
     *                          every approval task and lets the engine fail (quirk 16)
     */
    public record TaskDto(Long taskId, Long workflowId, String taskDefName, String taskType, String subject,
            Long requestId, String initiator, String actualOwner, int priority, String priorityLabel,
            LocalDateTime dueOn, String state, String stateLabel, String outcome, boolean completed,
            LocalDateTime createdOn, LocalDateTime lastUpdatedOn, Set<TaskOperation> allowedOperations) {

        // APEX: f101 P21 My Tasks - Report, export/f101/readable/application/pages/p00021.yaml:923.
        public static TaskDto from(Task t, Set<TaskOperation> allowed) {
            return new TaskDto(t.getTaskId(), t.getWorkflowId(), t.getTaskDefName(), t.getTaskType(), t.getSubject(),
                    t.getRequestId(), t.getInitiator(), t.getActualOwner(), t.getPriority(),
                    TaskDtos.priorityLabel(t.getPriority()), t.getDueOn(), t.getState(),
                    TaskPolicy.INFORMATION_REQUESTED.equals(t.getState()) ? "Information Requested" : initcap(t.getState()),
                    t.getOutcome(),
                    TaskPolicy.COMPLETED.equals(t.getState()), t.getCreatedOn(), t.getLastUpdatedOn(), allowed);
        }
    }

    public record ParameterDto(String staticId, String label, String value) {
        // APEX: f101 P7 Details region, export/f101/readable/application/pages/p00007.yaml:441.
        public static ParameterDto from(TaskParameter p) {
            return new ParameterDto(p.getParamStaticId(), p.getParamLabel(), p.getParamValue());
        }
    }

    /** Page 7: regions Subject + Overview (task) and Details (visible parameters). */
    public record TaskDetailDto(TaskDto task, List<ParameterDto> parameters, List<ParameterDto> updatableParameters) {
    }

    public record CommentDto(Long commentId, Long taskId, String text, String createdBy, LocalDateTime createdOn) {
        // APEX: f101 P7 Comments region, export/f101/readable/application/pages/p00007.yaml:1108.
        public static CommentDto from(TaskComment c) {
            return new CommentDto(c.getCommentId(), c.getTaskId(), c.getText(), c.getCreatedBy(), c.getCreatedOn());
        }
    }

    public record HistoryDto(Long historyId, String eventType, LocalDateTime eventTimestamp, String eventCreator,
            String displayMsg) {
        // APEX: f101 P7 History region, export/f101/readable/application/pages/p00007.yaml:1650.
        public static HistoryDto from(TaskHistory h) {
            return new HistoryDto(h.getHistoryId(), h.getEventType(), h.getEventTimestamp(), h.getEventCreator(),
                    h.getDisplayMsg());
        }
    }

    /** Entry of LOV {@code apex_approval.get_task_delegates}. */
    public record DelegateDto(String display, String value) {
    }

    /** @param message success message of the legacy page ("Task approved", ...) */
    public record TaskActionResult(String message, TaskDto task) {
    }

    public record CommentInput(@NotBlank @Size(max = 2000) String text) {
    }

    public record InformationInput(@Size(max = 4000) String text) {
    }

    public record InviteParticipantInput(
            // APEX: f101 P7 New Potential Owner validation, export/f101/readable/application/pages/p00007.yaml:4047–4066 (message :4061).
            @NotBlank(message = "Please provide a new potential owner") @Size(max = 100) String newPotentialOwner) {
    }

    public record RemoveParticipantInput(@Size(max = 100) String potentialOwner) {
    }

    public record UpdateParameterInput(@Size(max = 50) String parameter,
            // APEX: f101 P7 New Value validation, export/f101/readable/application/pages/p00007.yaml:4068–4087 (message :4082).
            @NotBlank(message = "Please provide a new parameter value") @Size(max = 100) String newValue) {
    }

    public record DelegateInput(@NotBlank @Size(max = 100) String newOwner) {
    }

    public record PriorityInput(@NotNull @Min(1) @Max(5) Integer priority) {
    }

    /** @param dueOn new due date; null clears it (the date picker has a clear button) */
    public record DueDateInput(LocalDateTime dueOn) {
    }
}
