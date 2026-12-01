package com.tcs.hr.service;

import com.tcs.hr.domain.AppUser;
import com.tcs.hr.domain.Task;
import com.tcs.hr.domain.TaskComment;
import com.tcs.hr.domain.TaskHistory;
import com.tcs.hr.domain.TaskParameter;
import com.tcs.hr.domain.WorkflowInstance;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.dto.TaskDtos.CommentDto;
import com.tcs.hr.dto.TaskDtos.DelegateDto;
import com.tcs.hr.dto.TaskDtos.HistoryDto;
import com.tcs.hr.dto.TaskDtos.ParameterDto;
import com.tcs.hr.dto.TaskDtos.TaskActionResult;
import com.tcs.hr.dto.TaskDtos.TaskDetailDto;
import com.tcs.hr.dto.TaskDtos.TaskDto;
import com.tcs.hr.exception.BadRequestException;
import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.repository.AppUserRepository;
import com.tcs.hr.repository.TaskCommentRepository;
import com.tcs.hr.repository.TaskHistoryRepository;
import com.tcs.hr.repository.TaskParameterRepository;
import com.tcs.hr.repository.TaskRepository;
import com.tcs.hr.repository.WorkflowInstanceRepository;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.security.Role;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import com.tcs.hr.workflow.RequestWorkflowEngine;
import com.tcs.hr.workflow.TaskOperation;
import com.tcs.hr.workflow.TaskPolicy;
import com.tcs.hr.workflow.WorkflowRules;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Pages 21 (Tasks) and 7 (Task Details): the approval task "Request Approval".
 * Life cycle: UNASSIGNED -> (claim) ASSIGNED -> (approve / reject) COMPLETED; release returns to
 * UNASSIGNED; cancel ends as CANCELLED (DISCOVERY 4.4).
 */
// APEX: f101 P7 Subject region, export/f101/readable/application/pages/p00007.yaml:43.
// APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
@Service
public class TaskService {

    /** P21_SORT_BY default DUE_ON = "priority asc, due_on asc nulls last"; CREATED_ON = sort=createdOn,desc. */
    static final SortSpec SORT = SortSpec.of("taskId", "subject", "state", "priority", "dueOn", "createdOn",
            "lastUpdatedOn", "initiator", "actualOwner", "outcome").defaultSort("priority,asc", "dueOn,asc", "taskId,asc");

    private static final List<String> PARAMETER_ORDER = List.of("EMPLOYEE", "REASON", "START_DATE", "END_DATE");
    // APEX: task_definitions.yaml:97–150. ASSUMPTION: A2, A10. Named default owners; invites must map to enabled approver accounts.
    private static final Set<String> DEFAULT_POTENTIAL_OWNERS = Set.of("ALICE", "HR_DEV", "HR_ADMIN");

    private final TaskRepository tasks;
    private final TaskParameterRepository parameters;
    private final TaskCommentRepository comments;
    private final TaskHistoryRepository history;
    private final WorkflowInstanceRepository instances;
    private final AppUserRepository users;
    private final RequestWorkflowEngine workflow;
    private final JdbcTemplate jdbc;

    public TaskService(TaskRepository tasks, TaskParameterRepository parameters, TaskCommentRepository comments,
            TaskHistoryRepository history, WorkflowInstanceRepository instances, AppUserRepository users,
            RequestWorkflowEngine workflow, JdbcTemplate jdbc) {
        this.tasks = tasks;
        this.parameters = parameters;
        this.comments = comments;
        this.history = history;
        this.instances = instances;
        this.users = users;
        this.workflow = workflow;
        this.jdbc = jdbc;
    }

    // APEX: f101 P21 My Tasks - Report, export/f101/readable/application/pages/p00021.yaml:924–936.
    @Transactional(readOnly = true)
    public PageResponse<TaskDto> list(PageQuery query, AuthenticatedUser user, List<String> state,
            List<Integer> priority, List<String> outcome, List<String> initiator, List<String> type,
            List<String> category, String actualOwner, Long requestId, LocalDateTime createdFrom,
            LocalDateTime createdTo, LocalDateTime dueFrom, LocalDateTime dueTo) {
        Sort sort = query.toSort(SORT);
        Specification<Task> spec = Specs.<Task>in("state", state)
                .and(Specs.in("priority", priority))
                .and(Specs.in("outcome", outcome))
                .and(Specs.in("initiator", initiator))
                .and(Specs.in("taskType", type))
                .and(Specs.in("taskDefName", category))
                .and(Specs.eq("actualOwner", actualOwner == null ? null : actualOwner.toUpperCase()))
                .and(Specs.eq("requestId", requestId))
                .and(Specs.between("createdOn", createdFrom, createdTo))
                .and(Specs.between("dueOn", dueFrom, dueTo))
                .and(Specs.contains(query.searchText(), "subject", "taskDefName", "initiator", "actualOwner", "state",
                        "outcome"));
        spec = spec.and(myTasks(user));
        Page<Task> page = tasks.findAll(spec, org.springframework.data.domain.PageRequest.of(query.pageIndex(),
                query.pageSize(), sort));
        Map<Long, String> workflowStates = instances.findAllById(page.getContent().stream().map(Task::getWorkflowId)
                        .filter(Objects::nonNull).collect(Collectors.toSet())).stream()
                .collect(Collectors.toMap(WorkflowInstance::getWorkflowId, WorkflowInstance::getState));
        return PageResponse.of(page, t -> TaskDto.from(t, allowed(t, user, workflowStates.get(t.getWorkflowId()))));
    }

    // APEX: f101 P7 Subject and task details, export/f101/readable/application/pages/p00007.yaml:37–137.
    @Transactional(readOnly = true)
    public TaskDetailDto get(Long id, AuthenticatedUser user) {
        Task task = readableTask(id, user);
        List<TaskParameter> taskParams = parameters.findAll(Specs.eq("taskId", id));
        List<ParameterDto> params = taskParams.stream()
                .filter(TaskParameter::isVisible)
                .sorted(java.util.Comparator.comparingInt((TaskParameter p) -> {
                    int i = PARAMETER_ORDER.indexOf(p.getParamStaticId());
                    return i < 0 ? PARAMETER_ORDER.size() : i;
                }).thenComparing(TaskParameter::getParamStaticId))
                .map(ParameterDto::from).toList();
        TaskDto taskDto = dto(task, user);
        List<ParameterDto> updatable = taskDto.allowedOperations().contains(TaskOperation.UPDATE_PARAMETER)
                ? taskParams.stream().filter(TaskParameter::isUpdatable)
                        .sorted(java.util.Comparator.comparing(TaskParameter::getParamStaticId)).map(ParameterDto::from).toList()
                : List.of();
        return new TaskDetailDto(taskDto, params, updatable);
    }

    // APEX: f101 P7 Comments, export/f101/readable/application/pages/p00007.yaml:1108.
    @Transactional(readOnly = true)
    public List<CommentDto> comments(Long id, AuthenticatedUser user) {
        readableTask(id, user);
        return comments.findAll(Specs.<TaskComment>eq("taskId", id), Sort.by("createdOn", "commentId")).stream()
                .map(CommentDto::from).toList();
    }

    // ASSUMPTION: A12 (MY_TASKS participant scope; no role-wide bypass).
    // APEX: f101 P21 My Tasks - Report (MY_TASKS context), export/f101/readable/application/pages/p00021.yaml:923.
    private Specification<Task> myTasks(AuthenticatedUser user) {
        String username = user.username().toUpperCase(Locale.ROOT);
        return (task, query, cb) -> {
            var overrides = query.subquery(Boolean.class);
            var scoped = overrides.from(Task.class);
            var candidate = scoped.<Task, String, Boolean>joinMap("potentialOwnerOverrides");
            overrides.select(candidate.value()).where(cb.equal(scoped.get("taskId"), task.get("taskId")),
                    cb.equal(candidate.key(), username));
            var potentialOwner = cb.coalesce(overrides, DEFAULT_POTENTIAL_OWNERS.contains(username));
            return cb.or(cb.isTrue(potentialOwner),
                    cb.equal(cb.upper(task.get("actualOwner")), username),
                    cb.and(cb.equal(cb.upper(task.get("initiator")), username),
                            cb.equal(task.get("state"), TaskPolicy.INFORMATION_REQUESTED)));
        };
    }

    // APEX: f101 P7 Subject, export/f101/readable/application/pages/p00007.yaml:37–72 (SINGLE_TASK).
    private Task readableTask(Long id, AuthenticatedUser user) {
        Task task = find(id);
        requireParticipant(task, user);
        return task;
    }

    // ASSUMPTION: A12 (same participant gate for task reads and operations).
    // APEX: f101 P7 Subject region (SINGLE_TASK context), export/f101/readable/application/pages/p00007.yaml:43.
    private void requireParticipant(Task task, AuthenticatedUser user) {
        String username = user.username().toUpperCase(Locale.ROOT);
        if (!potentialOwner(task, username) && !username.equalsIgnoreCase(task.getActualOwner())
                && !(username.equalsIgnoreCase(task.getInitiator())
                        && TaskPolicy.INFORMATION_REQUESTED.equals(task.getState()))) {
            // ASSUMPTION: A31
            throw new AccessDeniedException("Access denied");
        }
    }

    // APEX: f101 P7 History, export/f101/readable/application/pages/p00007.yaml:1650–1667.
    @Transactional(readOnly = true)
    public List<HistoryDto> history(Long id, AuthenticatedUser user) {
        readableTask(id, user);
        return history.findAll(Specs.<TaskHistory>eq("taskId", id), Sort.by("eventTimestamp", "historyId")).stream()
                .map(HistoryDto::from).toList();
    }

    // APEX: f101 P7 Delegate LOV, export/f101/readable/application/pages/p00007.yaml:2021–2025.
    @Transactional(readOnly = true)
    public List<DelegateDto> delegates(Long id, AuthenticatedUser user) {
        return delegatesOf(readableTask(id, user));
    }

    // APEX: f101 P7 Claim, export/f101/readable/application/pages/p00007.yaml:4090–4112.
    @Transactional
    public TaskActionResult claim(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.CLAIM);
        assign(task, user.username());
        event(task, "CLAIM", "Task claimed by " + user.username(), user);
        return result("Task claimed", task, user);
    }

    // APEX: f101 P7 Release, export/f101/readable/application/pages/p00007.yaml:4165–4190.
    @Transactional
    public TaskActionResult release(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.RELEASE);
        task.setActualOwner(null);
        task.setState(TaskPolicy.UNASSIGNED);
        event(task, "RELEASE", "Task released by " + user.username(), user);
        return result("Task released - can now be claimed by others", task, user);
    }

    // APEX: f101 P7 Approve, export/f101/readable/application/pages/p00007.yaml:4113–4138.
    @Transactional
    public TaskActionResult approve(Long id, AuthenticatedUser user) {
        return complete(id, user, TaskOperation.APPROVE, WorkflowRules.OUTCOME_APPROVED, "Task approved");
    }

    // APEX: f101 P7 Reject, export/f101/readable/application/pages/p00007.yaml:4139–4164.
    @Transactional
    public TaskActionResult reject(Long id, AuthenticatedUser user) {
        return complete(id, user, TaskOperation.REJECT, WorkflowRules.OUTCOME_REJECTED, "Task rejected");
    }

    // APEX: f101 P7 Delegate, export/f101/readable/application/pages/p00007.yaml:4191–4217.
    @Transactional
    public TaskActionResult delegate(Long id, String newOwner, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.DELEGATE);
        String owner = newOwner.trim().toUpperCase();
        if (delegatesOf(task).stream().noneMatch(d -> d.value().equals(owner))) {
            // ASSUMPTION: A22
            throw BadRequestException.field("newOwner", owner + " is not a potential owner of this task");
        }
        assign(task, owner);
        event(task, "DELEGATE", "Task delegated to " + owner + " by " + user.username(), user);
        return result("Task delegated to " + owner, task, user);
    }

    // APEX: f101 P7 Set Priority, export/f101/readable/application/pages/p00007.yaml:4218–4244.
    @Transactional
    public TaskActionResult setPriority(Long id, int priority, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.SET_PRIORITY);
        int old = task.getPriority();
        task.setPriority(priority);
        event(task, "SET_PRIORITY", "Task priority changed from " + old + " to " + priority, user);
        return result("Task priority changed", task, user);
    }

    // APEX: f101 P7 Set Due Date, export/f101/readable/application/pages/p00007.yaml:4245–4271.
    @Transactional
    public TaskActionResult setDueDate(Long id, LocalDateTime dueOn, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.SET_DUE_DATE);
        task.setDueOn(dueOn);
        event(task, "SET_DUE_DATE", dueOn == null ? "Task due date removed" : "Task due date set to " + dueOn, user);
        return result("Task due date updated", task, user);
    }

    // APEX: f101 P7 Cancel, export/f101/readable/application/pages/p00007.yaml:4380–4405.
    @Transactional
    public TaskActionResult cancel(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.CANCEL);
        task.setState(TaskPolicy.CANCELLED);
        event(task, "CANCEL", "Task canceled by " + user.username(), user);
        return result("Task canceled", task, user);
    }

    // APEX: export/f101/readable/application/pages/p00007.yaml:2173–2268,4272–4324
    @Transactional
    public TaskActionResult requestInformation(Long id, String message, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.REQUEST_INFORMATION);
        return information(task, message, TaskPolicy.INFORMATION_REQUESTED, TaskOperation.REQUEST_INFORMATION,
                "Information requested", user);
    }

    // APEX: f101 P7 Submit Information, export/f101/readable/application/pages/p00007.yaml:4298–4324.
    @Transactional
    public TaskActionResult submitInformation(Long id, String message, AuthenticatedUser user) {
        Task task = lock(id);
        if (!user.username().equalsIgnoreCase(task.getInitiator())) {
            // ASSUMPTION: A31
            throw new AccessDeniedException("Access denied");
        }
        requireOperation(task, user, TaskOperation.SUBMIT_INFORMATION);
        return information(task, message, TaskPolicy.ASSIGNED, TaskOperation.SUBMIT_INFORMATION,
                "Information submitted", user);
    }

    private TaskActionResult information(Task task, String message, String state, TaskOperation operation,
            String success, AuthenticatedUser user) {
        task.setState(state);
        if (message != null && !message.isBlank()) {
            storeComment(task, message.strip(), user);
        }
        event(task, operation.name(), success, user);
        return result(success, task, user);
    }

    // APEX: export/f101/readable/application/pages/p00007.yaml:2987,3026,4326–4378
    @Transactional
    public TaskActionResult changeParticipant(Long id, String participant, boolean invite, AuthenticatedUser user) {
        Task task = lock(id);
        TaskOperation operation = invite ? TaskOperation.INVITE_PARTICIPANT : TaskOperation.REMOVE_PARTICIPANT;
        require(task, user, operation);
        String name = participant == null ? "" : participant.strip().toUpperCase(Locale.ROOT);
        if (invite && users.findByUsername(name).filter(a -> a.isEnabled() && a.getRole().includes(Role.MANAGER)).isEmpty()) {
            // ASSUMPTION: A22
            throw new ConflictException("Unknown or ineligible approver: " + name);
        }
        if (invite ? potentialOwner(task, name)
                : !potentialOwner(task, name) || name.equalsIgnoreCase(task.getActualOwner())) {
            // ASSUMPTION: A22
            throw new ConflictException(invite ? "Already a potential owner: " + name : "Not a removable potential owner: " + name);
        }
        task.getPotentialOwnerOverrides().put(name, invite);
        String message = "Participant " + name + (invite ? " added to task as potential owner" : " removed from task.");
        event(task, operation.name(), message, user);
        return result(message, task, user);
    }

    // APEX: export/f101/readable/application/pages/p00007.yaml:2410–2456,4067–4087,4433–4459
    @Transactional
    public TaskActionResult updateParameter(Long id, String parameter, String value, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.UPDATE_PARAMETER);
        // ASSUMPTION: A23
        TaskParameter row = (parameter == null ? java.util.Optional.<TaskParameter>empty()
                : parameters.findById(new TaskParameter.Key(id, parameter)))
                .filter(TaskParameter::isUpdatable)
                .orElseThrow(() -> new ConflictException("Parameter is not updatable: " + parameter));
        row.setParamValue(value.strip());
        event(task, "UPDATE_PARAMETER", "Parameter updated", user);
        return result("Parameter updated", task, user);
    }

    // APEX: f101 P7 Add Comment, export/f101/readable/application/pages/p00007.yaml:3914–3955.
    @Transactional
    public CommentDto addComment(Long id, String text, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.COMMENT);
        TaskComment comment = storeComment(task, text, user);
        event(task, "COMMENT", "Comment added by " + user.username(), user);
        return CommentDto.from(comment);
    }

    // APEX: f101 P7 Add Comment action, export/f101/readable/application/pages/p00007.yaml:3914.
    private TaskComment storeComment(Task task, String text, AuthenticatedUser user) {
        TaskComment comment = new TaskComment();
        comment.setTaskId(task.getTaskId());
        comment.setText(text);
        comment.setCreatedBy(user.username());
        return comments.saveAndFlush(comment);
    }

    // APEX: f101 P7 Approve / Reject processes, export/f101/readable/application/pages/p00007.yaml:4113.
    private TaskActionResult complete(Long id, AuthenticatedUser user, TaskOperation operation, String outcome,
            String message) {
        Task task = lock(id);
        require(task, user, operation);
        if (TaskPolicy.UNASSIGNED.equals(task.getState())) {
            assign(task, user.username());
            event(task, "CLAIM", "Task claimed by " + user.username(), user);
        }
        task.setState(TaskPolicy.COMPLETED);
        task.setOutcome(outcome);
        task = tasks.saveAndFlush(task);
        event(task, operation.name(), "Task " + outcome.toLowerCase() + " by " + user.username(), user);
        workflow.taskCompleted(task, outcome, user, null);
        return result(message, task, user);
    }

    private void assign(Task task, String owner) {
        task.setActualOwner(owner);
        task.setState(TaskPolicy.ASSIGNED);
    }

    // APEX: f101 P7 Delegate LOV, export/f101/readable/application/pages/p00007.yaml:2021.
    private List<DelegateDto> delegatesOf(Task task) {
        return users.findAll(Specs.<AppUser>in("role", List.of(Role.ADMIN, Role.MANAGER))
                        .and(Specs.eq("enabled", true)), Sort.by("username")).stream()
                .map(AppUser::getUsername)
                .filter(name -> potentialOwner(task, name))
                .filter(name -> !name.equalsIgnoreCase(task.getActualOwner()))
                .map(name -> new DelegateDto(name, name)).toList();
    }

    // APEX: f101 P7 Invite / Remove Participant processes, export/f101/readable/application/pages/p00007.yaml:4326.
    private boolean potentialOwner(Task task, String username) {
        return task.getPotentialOwnerOverrides().getOrDefault(username, DEFAULT_POTENTIAL_OWNERS.contains(username));
    }

    /** 409 when the operation is not allowed in the current state of the task (the engine error of the legacy page). */
    private void require(Task task, AuthenticatedUser user, TaskOperation operation) {
        requireParticipant(task, user);
        requireOperation(task, user, operation);
    }

    // APEX: f101 P7 APEX_APPROVAL.IS_ALLOWED button conditions, export/f101/readable/application/pages/p00007.yaml:2907.
    private void requireOperation(Task task, AuthenticatedUser user, TaskOperation operation) {
        if (!allowed(task, user).contains(operation)) {
            // ASSUMPTION: A22
            String owner = task.getActualOwner() == null ? "" : ", owner " + task.getActualOwner();
            throw new ConflictException("Operation " + operation + " is not allowed for " + user.username()
                    + " on task " + task.getTaskId() + " (state " + task.getState() + owner + ")");
        }
    }

    // APEX: f101 P7 APEX_APPROVAL.IS_ALLOWED button conditions, export/f101/readable/application/pages/p00007.yaml:2907.
    private Set<TaskOperation> allowed(Task task, AuthenticatedUser user) {
        String workflowState = task.getWorkflowId() == null ? null
                : instances.findById(task.getWorkflowId()).map(WorkflowInstance::getState).orElse(null);
        return allowed(task, user, workflowState);
    }

    // APEX: f101 P7 APEX_APPROVAL.IS_ALLOWED button conditions, export/f101/readable/application/pages/p00007.yaml:2907.
    private Set<TaskOperation> allowed(Task task, AuthenticatedUser user, String workflowState) {
        return TaskPolicy.allowed(user.role(), user.username(), task.getState(), task.getActualOwner(), workflowState,
                task.getInitiator(), potentialOwner(task, user.username()));
    }

    // APEX: f101 P7 History region, export/f101/readable/application/pages/p00007.yaml:1650.
    private void event(Task task, String type, String message, AuthenticatedUser user) {
        TaskHistory row = new TaskHistory();
        row.setTaskId(task.getTaskId());
        row.setEventType(type);
        row.setDisplayMsg(message);
        row.setEventCreator(user.username());
        history.save(row);
    }

    private TaskActionResult result(String message, Task task, AuthenticatedUser user) {
        return new TaskActionResult(message, dto(tasks.saveAndFlush(task), user));
    }

    private TaskDto dto(Task task, AuthenticatedUser user) {
        return TaskDto.from(task, allowed(task, user));
    }

    private Task find(Long id) {
        return tasks.findById(id).orElseThrow(() -> NotFoundException.of("Task", id));
    }

    /** Serializes concurrent actions on one task: the first user who acts decides (W8). */
    private Task lock(Long id) {
        jdbc.queryForList("select task_id from tasks where task_id = ? for update", Long.class, id);
        return find(id);
    }
}
