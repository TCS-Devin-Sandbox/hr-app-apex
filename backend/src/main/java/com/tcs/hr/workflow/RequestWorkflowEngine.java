package com.tcs.hr.workflow;

import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.support.Specs;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.support.DbClock;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.domain.Employee;
import com.tcs.hr.domain.Request;
import com.tcs.hr.domain.Task;
import com.tcs.hr.domain.TaskHistory;
import com.tcs.hr.domain.TaskParameter;
import com.tcs.hr.domain.WorkflowActivity;
import com.tcs.hr.domain.WorkflowAudit;
import com.tcs.hr.domain.WorkflowInstance;
import com.tcs.hr.domain.WorkflowVariable;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.repository.RequestRepository;
import com.tcs.hr.repository.TaskHistoryRepository;
import com.tcs.hr.repository.TaskParameterRepository;
import com.tcs.hr.repository.TaskRepository;
import com.tcs.hr.repository.WorkflowActivityRepository;
import com.tcs.hr.repository.WorkflowAuditRepository;
import com.tcs.hr.repository.WorkflowInstanceRepository;
import com.tcs.hr.repository.WorkflowVariableRepository;
import com.tcs.hr.workflow.TransitionTable.Trigger;
import com.tcs.hr.workflow.WorkflowRules.Activity;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * "Request Workflow" (f101 version 1.3) as a plain state machine, no workflow engine. It runs
 * synchronously inside the transaction of the submit and of the approve / reject call (T5).
 * Every activity is stored in workflow_activities and every step in workflow_audit.
 */
// APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
// APEX: f101 Request Workflow v1.3 activities (Start through End), export/f101/readable/application/shared_components/workflows.yaml:459.
// APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
// APEX: f101 Request Workflow v1.3 Manual Approval, export/f101/readable/application/shared_components/workflows.yaml:606.
// APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
@Service
public class RequestWorkflowEngine {

    public static final String STATE_ACTIVE = "ACTIVE";
    public static final String STATE_COMPLETED = "COMPLETED";
    public static final String STATE_SUSPENDED = "SUSPENDED";
    public static final String STATE_TERMINATED = "TERMINATED";
    public static final String STATE_FAULTED = "FAULTED";
    public static final String ACTIVITY_WAITING = "WAITING";

    private final WorkflowInstanceRepository instances;
    private final WorkflowActivityRepository activities;
    private final WorkflowVariableRepository variables;
    private final WorkflowAuditRepository audits;
    private final TaskRepository tasks;
    private final TaskParameterRepository taskParameters;
    private final TaskHistoryRepository taskHistory;
    private final RequestRepository requests;
    private final EmployeeRepository employees;
    private final WorkflowService stateMachine;
    private final DbClock clock;

    public RequestWorkflowEngine(WorkflowInstanceRepository instances, WorkflowActivityRepository activities,
            WorkflowVariableRepository variables, WorkflowAuditRepository audits, TaskRepository tasks,
            TaskParameterRepository taskParameters, TaskHistoryRepository taskHistory, RequestRepository requests,
            EmployeeRepository employees, WorkflowService stateMachine, DbClock clock) {
        this.instances = instances;
        this.activities = activities;
        this.variables = variables;
        this.audits = audits;
        this.tasks = tasks;
        this.taskParameters = taskParameters;
        this.taskHistory = taskHistory;
        this.requests = requests;
        this.employees = employees;
        this.stateMachine = stateMachine;
        this.clock = clock;
    }

    /**
     * Page 16 process "Request Workflow" (type Start). {@code from} is the status before the
     * submit: null for a request inserted by the same call, Draft otherwise. The initiator is the
     * session user, not the employee of the request (quirk 15).
     */
    // APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    @Transactional
    public WorkflowInstance start(Request request, RequestStatus from, AuthenticatedUser user) {
        String initiator = user.username();
        // ASSUMPTION: A25
        Employee employee = employees.findById(request.getEmployeeId()).orElseThrow(
                () -> new ConflictException("Employee " + request.getEmployeeId() + " of the request does not exist"));
        String subject = WorkflowRules.subject(request.getRequestId(), request.getReason(), employee.getFirstName(),
                employee.getLastName());
        LocalDateTime now = clock.now();

        WorkflowInstance workflow = new WorkflowInstance();
        workflow.setTitle(subject);
        workflow.setInitiator(initiator);
        workflow.setRequestId(request.getRequestId());
        workflow = instances.saveAndFlush(workflow);
        variable(workflow, WorkflowRules.PARAM_REQUEST_ID, "Request Id", "PARAMETER", "NUMBER",
                String.valueOf(request.getRequestId()));
        variable(workflow, WorkflowRules.PARAM_REQUEST_SUBJECT, "Request Subject", "PARAMETER", "VARCHAR2", subject);
        variable(workflow, WorkflowRules.VAR_TASK_OUTCOME, "Task Outcome", "VARIABLE", "VARCHAR2", null);
        audit(workflow, null, "CREATE", "Workflow \"" + subject + "\" started", initiator);

        complete(workflow, Activity.START, now, initiator, null);
        stateMachine.move(request, from, RequestStatus.SUBMITTED, Trigger.WORKFLOW,
                initiator, user.role(), null, null);
        complete(workflow, Activity.REQUEST_SUBMITTED, now, initiator, statusNote(from, RequestStatus.SUBMITTED));

        // APEX: f101 Request Workflow v1.3, Evaluate days connection, export/f101/readable/application/shared_components/workflows.yaml:509–517.
        boolean review = WorkflowRules.moreThanOneDay(request.getStartDate(), request.getEndDate());
        complete(workflow, Activity.MORE_THAN_ONE_DAY, now, initiator, "result " + (review ? "TRUE" : "FALSE"));
        if (review) {
            stateMachine.move(request, RequestStatus.SUBMITTED, RequestStatus.UNDER_REVIEW, Trigger.WORKFLOW,
                    initiator, null, null, null);
            complete(workflow, Activity.REQUEST_UNDER_REVIEW, now, initiator,
                    statusNote(RequestStatus.SUBMITTED, RequestStatus.UNDER_REVIEW));
            // APEX: f101 Request Workflow v1.3, Manual Approval connection, export/f101/readable/application/shared_components/workflows.yaml:596–604.
            WorkflowActivity waiting = activity(workflow, Activity.MANUAL_APPROVAL, ACTIVITY_WAITING, now, null);
            audit(workflow, waiting.getActivityId(), "WAIT_ACTIVITY",
                    "Activity \"" + Activity.MANUAL_APPROVAL.displayName() + "\" is waiting for the task", initiator);
            createTask(workflow, waiting, request, employee, subject, initiator);
        } else {
            stateMachine.move(request, RequestStatus.SUBMITTED, RequestStatus.APPROVED, Trigger.WORKFLOW,
                    initiator, null, null, null);
            complete(workflow, Activity.REQUEST_APPROVED, now, initiator,
                    statusNote(RequestStatus.SUBMITTED, RequestStatus.APPROVED));
            finish(workflow, now, initiator);
        }
        return workflow;
    }

    /**
     * Continues after "Manual Approval": stores TASK_OUTCOME, evaluates "Approved ?" and sets the
     * request to Approved or Rejected. A request deleted meanwhile is skipped, as the legacy
     * UPDATE simply hits no row (W10).
     */
    // APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
    @Transactional
    public void taskCompleted(Task task, String outcome, AuthenticatedUser actor, String comment) {
        String user = actor.username();
        if (task.getWorkflowId() == null) {
            return;
        }
        Optional<WorkflowInstance> found = instances.findById(task.getWorkflowId());
        if (found.isEmpty()) {
            return;
        }
        WorkflowInstance workflow = found.get();
        LocalDateTime now = clock.now();
        variables.findAll(Specs.<WorkflowVariable>eq("workflowId", workflow.getWorkflowId())
                .and(Specs.eq("staticId", WorkflowRules.VAR_TASK_OUTCOME))).forEach(v -> {
                    v.setValue(outcome);
                    variables.save(v);
                });
        if (task.getActivityId() != null) {
            activities.findById(task.getActivityId()).ifPresent(waiting -> {
                waiting.setState(STATE_COMPLETED);
                waiting.setEndTime(now);
                activities.save(waiting);
                audit(workflow, waiting.getActivityId(), "COMPLETE_ACTIVITY",
                        "Activity \"" + waiting.getName() + "\" completed: task outcome " + outcome, user);
            });
        }
        boolean approved = WorkflowRules.isApproved(outcome);
        complete(workflow, Activity.APPROVED, now, user, "result " + (approved ? "TRUE" : "FALSE"));
        RequestStatus target = approved ? RequestStatus.APPROVED : RequestStatus.REJECTED;
        Optional<Request> request = workflow.getRequestId() == null ? Optional.empty()
                : requests.findById(workflow.getRequestId());
        String note;
        if (request.isPresent()) {
            RequestStatus from = WorkflowService.statusOf(request.get());
            stateMachine.move(request.get(), from, target, Trigger.TASK, user, actor.role(), outcome, comment);
            note = statusNote(from, target);
        } else {
            note = "request " + workflow.getRequestId() + " no longer exists, no status written";
        }
        complete(workflow, approved ? Activity.REQUEST_APPROVED : Activity.REQUEST_REJECTED, now, user, note);
        finish(workflow, now, user);
    }

    /** Workflow history row (activityId null) or activity audit row. */
    // APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
    public void audit(WorkflowInstance workflow, Long activityId, String action, String message, String user) {
        WorkflowAudit row = new WorkflowAudit();
        row.setWorkflowId(workflow.getWorkflowId());
        row.setActivityId(activityId);
        row.setAction(action);
        row.setDisplayMsg(message);
        row.setCreatedBy(user);
        audits.save(row);
    }

    // APEX: f101 Request Workflow v1.3, Approved/Rejected connections to End and End activity,
    // export/f101/readable/application/shared_components/workflows.yaml:761–769, 795–812.
    private void finish(WorkflowInstance workflow, LocalDateTime now, String user) {
        complete(workflow, Activity.END, now, user, null);
        workflow.setState(STATE_COMPLETED);
        instances.save(workflow);
        audit(workflow, null, "COMPLETE", "Workflow completed", user);
    }

    private void complete(WorkflowInstance workflow, Activity def, LocalDateTime now, String user, String note) {
        WorkflowActivity activity = activity(workflow, def, STATE_COMPLETED, now, now);
        audit(workflow, activity.getActivityId(), "COMPLETE_ACTIVITY",
                "Activity \"" + def.displayName() + "\" completed" + (note == null ? "" : ": " + note), user);
    }

    // APEX: f101 Request Workflow v1.3 activities (Start through End), export/f101/readable/application/shared_components/workflows.yaml:459.
    private WorkflowActivity activity(WorkflowInstance workflow, Activity def, String state, LocalDateTime start,
            LocalDateTime end) {
        WorkflowActivity activity = new WorkflowActivity();
        activity.setWorkflowId(workflow.getWorkflowId());
        activity.setStaticId(def.staticId());
        activity.setName(def.displayName());
        activity.setType(def.type());
        activity.setState(state);
        activity.setStartTime(start);
        activity.setEndTime(end);
        return activities.saveAndFlush(activity);
    }

    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    private void variable(WorkflowInstance workflow, String staticId, String label, String type, String dataType,
            String value) {
        WorkflowVariable variable = new WorkflowVariable();
        variable.setWorkflowId(workflow.getWorkflowId());
        variable.setStaticId(staticId);
        variable.setLabel(label);
        variable.setVariableType(type);
        variable.setDataType(dataType);
        variable.setValue(value);
        variables.save(variable);
    }

    /** Human task "Request Approval": subject = REQUEST_SUBJECT, four read-only parameters (dates as ISO text, W15). */
    // APEX: f101 Request Workflow v1.3 Manual Approval, export/f101/readable/application/shared_components/workflows.yaml:606.
    // APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
    private void createTask(WorkflowInstance workflow, WorkflowActivity activity, Request request, Employee employee,
            String subject, String initiator) {
        Task task = new Task();
        task.setWorkflowId(workflow.getWorkflowId());
        task.setActivityId(activity.getActivityId());
        task.setSubject(subject);
        task.setRequestId(request.getRequestId());
        task.setInitiator(initiator);
        task = tasks.saveAndFlush(task);
        String name = (employee.getFirstName() == null ? "" : employee.getFirstName()) + " " + employee.getLastName();
        parameter(task, "EMPLOYEE", "Employee", name);
        parameter(task, "REASON", "Reason", request.getReason());
        parameter(task, "START_DATE", "Start Date", request.getStartDate().toString());
        parameter(task, "END_DATE", "End Date", request.getEndDate().toString());
        TaskHistory created = new TaskHistory();
        created.setTaskId(task.getTaskId());
        created.setEventType("CREATE");
        created.setDisplayMsg("Task created");
        created.setEventCreator(initiator);
        taskHistory.save(created);
    }

    // APEX: f101 Request Workflow v1.3 Manual Approval, export/f101/readable/application/shared_components/workflows.yaml:606.
    private void parameter(Task task, String staticId, String label, String value) {
        TaskParameter parameter = new TaskParameter();
        parameter.setTaskId(task.getTaskId());
        parameter.setParamStaticId(staticId);
        parameter.setParamLabel(label);
        parameter.setParamValue(value);
        parameter.setVisible(true);
        parameter.setUpdatable(false);
        taskParameters.save(parameter);
    }

    private static String statusNote(RequestStatus from, RequestStatus to) {
        return "request status " + (from == null ? "(new)" : from.dbValue()) + " -> " + to.dbValue();
    }
}
