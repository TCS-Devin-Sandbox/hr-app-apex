package com.tcs.hr.workflow;

import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.domain.Task;
import com.tcs.hr.domain.TaskHistory;
import com.tcs.hr.domain.WorkflowActivity;
import com.tcs.hr.domain.WorkflowAudit;
import com.tcs.hr.domain.WorkflowInstance;
import com.tcs.hr.domain.WorkflowVariable;
import com.tcs.hr.repository.TaskHistoryRepository;
import com.tcs.hr.repository.TaskRepository;
import com.tcs.hr.repository.WorkflowActivityRepository;
import com.tcs.hr.repository.WorkflowAuditRepository;
import com.tcs.hr.repository.WorkflowInstanceRepository;
import com.tcs.hr.repository.WorkflowVariableRepository;
import com.tcs.hr.dto.WorkflowDtos.ActivityDto;
import com.tcs.hr.dto.WorkflowDtos.AuditDto;
import com.tcs.hr.dto.WorkflowDtos.VariableDto;
import com.tcs.hr.dto.WorkflowDtos.WorkflowActionResult;
import com.tcs.hr.dto.WorkflowDtos.WorkflowDetailDto;
import com.tcs.hr.dto.WorkflowDtos.WorkflowDto;
import com.tcs.hr.dto.WorkflowDtos.WorkflowOperation;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Workflow console, pages 18 and 19: {@code apex_workflow.get_workflows('ADMIN_WORKFLOWS')} = all instances, ADMIN only (W12). */
// APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
// APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
// APEX: f101 P19 Update Variable process, export/f101/readable/application/pages/p00019.yaml:2081.
// APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
// APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
// APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
// APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
@Service
public class WorkflowConsoleService {

    /** P18_SORT_BY default LAST_UPDATED_ON desc; "Create Date" = sort=createdOn,desc. */
    static final SortSpec SORT = SortSpec.of("workflowId", "title", "state", "initiator", "createdOn", "lastUpdatedOn",
            "requestId").defaultSort("lastUpdatedOn,desc", "workflowId,desc");

    private final WorkflowInstanceRepository instances;
    private final WorkflowActivityRepository activities;
    private final WorkflowVariableRepository variables;
    private final WorkflowAuditRepository audits;
    private final TaskRepository tasks;
    private final TaskHistoryRepository taskHistory;
    private final RequestWorkflowEngine engine;
    private final JdbcTemplate jdbc;

    public WorkflowConsoleService(WorkflowInstanceRepository instances, WorkflowActivityRepository activities,
            WorkflowVariableRepository variables, WorkflowAuditRepository audits, TaskRepository tasks,
            TaskHistoryRepository taskHistory, RequestWorkflowEngine engine, JdbcTemplate jdbc) {
        this.instances = instances;
        this.activities = activities;
        this.variables = variables;
        this.audits = audits;
        this.tasks = tasks;
        this.taskHistory = taskHistory;
        this.engine = engine;
        this.jdbc = jdbc;
    }

    /** Replacement of {@code apex_workflow.is_allowed} for an ADMIN (W7). */
    // APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
    // APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
    // APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
    // APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
    public static Set<WorkflowOperation> allowed(String state) {
        return switch (state == null ? "" : state) {
            case RequestWorkflowEngine.STATE_ACTIVE ->
                    EnumSet.of(WorkflowOperation.SUSPEND, WorkflowOperation.TERMINATE, WorkflowOperation.UPDATE_VARIABLE);
            case RequestWorkflowEngine.STATE_SUSPENDED ->
                    EnumSet.of(WorkflowOperation.RESUME, WorkflowOperation.TERMINATE, WorkflowOperation.UPDATE_VARIABLE);
            case RequestWorkflowEngine.STATE_FAULTED ->
                    EnumSet.of(WorkflowOperation.RETRY, WorkflowOperation.TERMINATE, WorkflowOperation.UPDATE_VARIABLE);
            default -> EnumSet.noneOf(WorkflowOperation.class);
        };
    }

    // APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
    @Transactional(readOnly = true)
    public PageResponse<WorkflowDto> list(PageQuery query, List<String> state, List<String> initiator,
            List<String> type, Long requestId, LocalDateTime createdFrom, LocalDateTime createdTo) {
        Specification<WorkflowInstance> spec = Specs.<WorkflowInstance>in("state", state)
                .and(Specs.in("initiator", initiator))
                .and(Specs.in("workflowDefName", type))
                .and(Specs.eq("requestId", requestId))
                .and(Specs.between("createdOn", createdFrom, createdTo))
                .and(Specs.contains(query.searchText(), "title", "workflowDefName", "initiator", "state"));
        return PageResponse.of(instances.findAll(spec, query.toPageable(SORT)), WorkflowDto::from);
    }

    // APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
    @Transactional(readOnly = true)
    public WorkflowDetailDto get(Long id) {
        WorkflowInstance workflow = find(id);
        Specification<WorkflowVariable> ofWorkflow = Specs.eq("workflowId", id);
        return new WorkflowDetailDto(WorkflowDto.from(workflow),
                activities.findAll(Specs.<WorkflowActivity>eq("workflowId", id), Sort.by("startTime", "activityId"))
                        .stream().map(ActivityDto::from).toList(),
                variables.findAll(ofWorkflow.and(Specs.eq("variableType", "VARIABLE")), Sort.by("label")).stream()
                        .map(VariableDto::from).toList(),
                variables.findAll(ofWorkflow.and(Specs.eq("variableType", "PARAMETER")), Sort.by("label")).stream()
                        .map(VariableDto::from).toList(),
                audits.findAll(Specs.<WorkflowAudit>eq("workflowId", id).and(Specs.isNull("activityId")),
                        Sort.by("auditId")).stream().map(AuditDto::from).toList());
    }

    /** Region "Activity Audit" (SQL C of page 19). */
    // APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
    @Transactional(readOnly = true)
    public List<AuditDto> activityAudit(Long id, Long activityId) {
        find(id);
        activities.findOne(Specs.<WorkflowActivity>eq("workflowId", id).and(Specs.eq("activityId", activityId)))
                .orElseThrow(() -> NotFoundException.of("Workflow activity", activityId));
        return audits.findAll(Specs.<WorkflowAudit>eq("workflowId", id).and(Specs.eq("activityId", activityId)),
                Sort.by("auditId")).stream().map(AuditDto::from).toList();
    }

    /** While suspended, task actions are refused (W7). */
    // APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
    @Transactional
    public WorkflowActionResult suspend(Long id, AuthenticatedUser user) {
        WorkflowInstance workflow = lock(id, WorkflowOperation.SUSPEND);
        return change(workflow, RequestWorkflowEngine.STATE_SUSPENDED, "SUSPEND", "Workflow suspended", user);
    }

    // APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
    @Transactional
    public WorkflowActionResult resume(Long id, AuthenticatedUser user) {
        WorkflowInstance workflow = lock(id, WorkflowOperation.RESUME);
        return change(workflow, RequestWorkflowEngine.STATE_ACTIVE, "RESUME", "Workflow resumed", user);
    }

    /** Instance TERMINATED, its waiting activity TERMINATED, its open task CANCELLED; the request status is not changed (W7). */
    // APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
    @Transactional
    public WorkflowActionResult terminate(Long id, AuthenticatedUser user) {
        WorkflowInstance workflow = lock(id, WorkflowOperation.TERMINATE);
        LocalDateTime now = jdbc.queryForObject("select localtimestamp", LocalDateTime.class);
        for (WorkflowActivity activity : activities.findAll(Specs.<WorkflowActivity>eq("workflowId", id)
                .and(Specs.in("state", List.of(RequestWorkflowEngine.ACTIVITY_WAITING, RequestWorkflowEngine.STATE_FAULTED))))) {
            activity.setState(RequestWorkflowEngine.STATE_TERMINATED);
            activity.setEndTime(now);
            activities.save(activity);
            engine.audit(workflow, activity.getActivityId(), "TERMINATE_ACTIVITY",
                    "Activity \"" + activity.getName() + "\" terminated", user.username());
        }
        for (Task task : tasks.findAll(Specs.<Task>eq("workflowId", id)
                .and(Specs.in("state", List.of(TaskPolicy.UNASSIGNED, TaskPolicy.ASSIGNED, TaskPolicy.INFORMATION_REQUESTED))))) {
            task.setState(TaskPolicy.CANCELLED);
            tasks.save(task);
            TaskHistory row = new TaskHistory();
            row.setTaskId(task.getTaskId());
            row.setEventType("CANCEL");
            row.setDisplayMsg("Task canceled: workflow terminated by " + user.username());
            row.setEventCreator(user.username());
            taskHistory.save(row);
        }
        return change(workflow, RequestWorkflowEngine.STATE_TERMINATED, "TERMINATE", "Workflow terminated", user);
    }

    /**
     * Offered only for a FAULTED instance. This engine runs inside the caller's transaction and
     * rolls back on error, so it never stores FAULTED itself; for such a row the faulted activity
     * goes back to WAITING with retry_count + 1 and the instance to ACTIVE.
     */
    // APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
    @Transactional
    public WorkflowActionResult retry(Long id, AuthenticatedUser user) {
        WorkflowInstance workflow = lock(id, WorkflowOperation.RETRY);
        for (WorkflowActivity activity : activities.findAll(Specs.<WorkflowActivity>eq("workflowId", id)
                .and(Specs.eq("state", RequestWorkflowEngine.STATE_FAULTED)))) {
            activity.setState(RequestWorkflowEngine.ACTIVITY_WAITING);
            activity.setErrorMessage(null);
            activity.setEndTime(null);
            activity.setRetryCount(activity.getRetryCount() + 1);
            activities.save(activity);
        }
        return change(workflow, RequestWorkflowEngine.STATE_ACTIVE, "RETRY", "Workflow retried", user);
    }

    /** {@code apex_workflow.update_variables}: variables only (TASK_OUTCOME), not parameters. */
    // APEX: f101 P19 Update Variable process, export/f101/readable/application/pages/p00019.yaml:2081.
    @Transactional
    public VariableDto updateVariable(Long id, String staticId, String value, AuthenticatedUser user) {
        WorkflowInstance workflow = lock(id, null);
        WorkflowVariable variable = variables.findOne(Specs.<WorkflowVariable>eq("workflowId", id)
                        .and(Specs.eq("staticId", staticId)).and(Specs.eq("variableType", "VARIABLE")))
                .orElseThrow(() -> NotFoundException.of("Workflow variable", staticId));
        requireAllowed(workflow, WorkflowOperation.UPDATE_VARIABLE);
        String newValue = value == null || value.isBlank() ? null : value.trim();
        String oldValue = variable.getValue();
        variable.setValue(newValue);
        variable = variables.saveAndFlush(variable);
        engine.audit(workflow, null, "UPDATE_VARIABLE", "Variable \"" + variable.getLabel() + "\" changed from "
                + display(oldValue) + " to " + display(newValue), user.username());
        return VariableDto.from(variable);
    }

    private static String display(String value) {
        return value == null ? "(null)" : "\"" + value + "\"";
    }

    private WorkflowActionResult change(WorkflowInstance workflow, String state, String action, String message,
            AuthenticatedUser user) {
        workflow.setState(state);
        workflow = instances.saveAndFlush(workflow);
        engine.audit(workflow, null, action, message, user.username());
        return new WorkflowActionResult(message, WorkflowDto.from(workflow));
    }

    // APEX: f101 P19 Suspend process, export/f101/readable/application/pages/p00019.yaml:2114.
    // APEX: f101 P19 Resume process, export/f101/readable/application/pages/p00019.yaml:2140.
    // APEX: f101 P19 Terminate process, export/f101/readable/application/pages/p00019.yaml:2166.
    // APEX: f101 P19 Retry process, export/f101/readable/application/pages/p00019.yaml:2192.
    private static void requireAllowed(WorkflowInstance workflow, WorkflowOperation operation) {
        if (!allowed(workflow.getState()).contains(operation)) {
            // ASSUMPTION: A24
            throw new ConflictException("Operation " + operation + " is not allowed for workflow "
                    + workflow.getWorkflowId() + " in state " + workflow.getState());
        }
    }

    private WorkflowInstance find(Long id) {
        return instances.findById(id).orElseThrow(() -> NotFoundException.of("Workflow", id));
    }

    private WorkflowInstance lock(Long id, WorkflowOperation operation) {
        jdbc.queryForList("select workflow_id from workflow_instances where workflow_id = ? for update", Long.class, id);
        WorkflowInstance workflow = find(id);
        if (operation != null) {
            requireAllowed(workflow, operation);
        }
        return workflow;
    }
}
