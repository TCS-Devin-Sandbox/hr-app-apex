package com.tcs.hr.dto;

import com.tcs.hr.domain.WorkflowActivity;
import com.tcs.hr.domain.WorkflowAudit;
import com.tcs.hr.domain.WorkflowInstance;
import com.tcs.hr.domain.WorkflowVariable;
import com.tcs.hr.workflow.WorkflowConsoleService;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/** DTOs of pages 18 (Workflows) and 19 (Workflow Form). */
// APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
// APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
// APEX: f101 P19 Activities region, export/f101/readable/application/pages/p00019.yaml:209.
// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
// APEX: f101 P19 Variables region, export/f101/readable/application/pages/p00019.yaml:686.
// APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
public final class WorkflowDtos {

    private WorkflowDtos() {
    }

    public enum WorkflowOperation {
        SUSPEND, RESUME, TERMINATE, RETRY, UPDATE_VARIABLE
    }

    /** @param stateLabel badge text: Active, Completed, Suspended, Terminated, Faulted */
    public record WorkflowDto(Long workflowId, String workflowDefName, String workflowVersion, String title,
            String initiator, String state, String stateLabel, Long requestId, LocalDateTime createdOn,
            LocalDateTime lastUpdatedOn, Set<WorkflowOperation> allowedOperations) {

        // APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
        public static WorkflowDto from(WorkflowInstance w) {
            return new WorkflowDto(w.getWorkflowId(), w.getWorkflowDefName(), w.getWorkflowVersion(), w.getTitle(),
                    w.getInitiator(), w.getState(), TaskDtos.initcap(w.getState()), w.getRequestId(), w.getCreatedOn(),
                    w.getLastUpdatedOn(), WorkflowConsoleService.allowed(w.getState()));
        }
    }

    /** Row of region Activities (SQL B of page 19) with its badge. */
    public record ActivityDto(Long activityId, String staticId, String type, String name, String state,
            String errorMessage, LocalDateTime dueOn, int retryCount, LocalDateTime startTime, LocalDateTime endTime,
            String badgeText, String badgeState) {

        // APEX: f101 P19 Activities region, export/f101/readable/application/pages/p00019.yaml:209.
        public static ActivityDto from(WorkflowActivity a) {
            String badge = switch (a.getState() == null ? "" : a.getState()) {
                case "WAITING", "FAULTED" -> "danger";
                case "COMPLETED" -> "success";
                case "TERMINATED" -> "warning";
                default -> null;
            };
            return new ActivityDto(a.getActivityId(), a.getStaticId(), a.getType(), a.getName(), a.getState(),
                    a.getErrorMessage(), a.getDueOn(), a.getRetryCount(), a.getStartTime(), a.getEndTime(),
                    TaskDtos.initcap(a.getState()), badge);
        }
    }

    public record VariableDto(String staticId, String label, String dataType, String value) {
        // APEX: f101 P19 Variables region, export/f101/readable/application/pages/p00019.yaml:686.
        public static VariableDto from(WorkflowVariable v) {
            return new VariableDto(v.getStaticId(), v.getLabel(), v.getDataType(), v.getValue());
        }
    }

    public record AuditDto(Long auditId, Long activityId, LocalDateTime createdOn, String createdBy, String action,
            String displayMsg) {
        // APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
        public static AuditDto from(WorkflowAudit a) {
            return new AuditDto(a.getAuditId(), a.getActivityId(), a.getCreatedOn(), a.getCreatedBy(), a.getAction(),
                    a.getDisplayMsg());
        }
    }

    /**
     * Page 19 in one response.
     *
     * @param history workflow_audit rows without an activity (region History); the rows of one
     *                activity come from {@code /activities/{activityId}/audit}
     */
    public record WorkflowDetailDto(WorkflowDto workflow, List<ActivityDto> activities, List<VariableDto> variables,
            List<VariableDto> parameters, List<AuditDto> history) {
    }

    /** @param message success message of the legacy page ("Workflow suspended", ...) */
    public record WorkflowActionResult(String message, WorkflowDto workflow) {
    }

    /** @param value new value, at most 4000 characters, trimmed; may be empty (P19_NEW_VALUE is not required) */
    public record VariableInput(@Size(max = 4000) String value) {
    }
}
