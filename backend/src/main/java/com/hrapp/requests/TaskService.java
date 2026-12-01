package com.hrapp.requests;

import com.hrapp.common.error.BadRequestException;
import com.hrapp.common.error.ConflictException;
import com.hrapp.common.error.NotFoundException;
import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.paging.Specs;
import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.Role;
import com.hrapp.domain.entity.AppUser;
import com.hrapp.domain.entity.Task;
import com.hrapp.domain.entity.TaskComment;
import com.hrapp.domain.entity.TaskHistory;
import com.hrapp.domain.entity.TaskParameter;
import com.hrapp.domain.entity.WorkflowInstance;
import com.hrapp.domain.repository.AppUserRepository;
import com.hrapp.domain.repository.TaskCommentRepository;
import com.hrapp.domain.repository.TaskHistoryRepository;
import com.hrapp.domain.repository.TaskParameterRepository;
import com.hrapp.domain.repository.TaskRepository;
import com.hrapp.domain.repository.WorkflowInstanceRepository;
import com.hrapp.requests.TaskDtos.CommentDto;
import com.hrapp.requests.TaskDtos.DelegateDto;
import com.hrapp.requests.TaskDtos.HistoryDto;
import com.hrapp.requests.TaskDtos.ParameterDto;
import com.hrapp.requests.TaskDtos.TaskActionResult;
import com.hrapp.requests.TaskDtos.TaskDetailDto;
import com.hrapp.requests.TaskDtos.TaskDto;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Pages 21 (Tasks) and 7 (Task Details): the approval task "Request Approval".
 * Life cycle: UNASSIGNED -> (claim) ASSIGNED -> (approve / reject) COMPLETED; release returns to
 * UNASSIGNED; cancel ends as CANCELLED (DISCOVERY 4.4).
 */
@Service
public class TaskService {

    /** P21_SORT_BY default DUE_ON = "priority asc, due_on asc nulls last"; CREATED_ON = sort=createdOn,desc. */
    static final SortSpec SORT = SortSpec.of("taskId", "subject", "state", "priority", "dueOn", "createdOn",
            "lastUpdatedOn", "initiator", "actualOwner", "outcome").defaultSort("priority,asc", "dueOn,asc", "taskId,asc");

    private static final List<String> PARAMETER_ORDER = List.of("EMPLOYEE", "REASON", "START_DATE", "END_DATE");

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

    /** {@code apex_approval.get_tasks('MY_TASKS')}: all tasks for MANAGER and ADMIN, none for EMPLOYEE (W11, S6). */
    @Transactional(readOnly = true)
    public PageResponse<TaskDto> list(PageQuery query, AuthenticatedUser user, List<String> state,
            List<Integer> priority, List<String> outcome, List<String> initiator, List<String> type,
            List<String> category, String actualOwner, Long requestId, LocalDateTime createdFrom,
            LocalDateTime createdTo, LocalDateTime dueFrom, LocalDateTime dueTo) {
        Sort sort = query.toSort(SORT);
        if (!user.role().includes(Role.MANAGER)) {
            return PageResponse.of(List.of(), query.pageIndex(), query.pageSize(), 0, List.of());
        }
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
        Page<Task> page = tasks.findAll(spec, org.springframework.data.domain.PageRequest.of(query.pageIndex(),
                query.pageSize(), sort));
        Map<Long, String> workflowStates = instances.findAllById(page.getContent().stream().map(Task::getWorkflowId)
                        .filter(Objects::nonNull).collect(Collectors.toSet())).stream()
                .collect(Collectors.toMap(WorkflowInstance::getWorkflowId, WorkflowInstance::getState));
        return PageResponse.of(page, t -> TaskDto.from(t, TaskPolicy.allowed(user.role(), user.username(),
                t.getState(), t.getActualOwner(), workflowStates.get(t.getWorkflowId()), t.getInitiator())));
    }

    @Transactional(readOnly = true)
    public TaskDetailDto get(Long id, AuthenticatedUser user) {
        Task task = find(id);
        List<ParameterDto> params = parameters.findAll(Specs.<TaskParameter>eq("taskId", id)).stream()
                .filter(TaskParameter::isVisible)
                .sorted(java.util.Comparator.comparingInt((TaskParameter p) -> {
                    int i = PARAMETER_ORDER.indexOf(p.getParamStaticId());
                    return i < 0 ? PARAMETER_ORDER.size() : i;
                }).thenComparing(TaskParameter::getParamStaticId))
                .map(ParameterDto::from).toList();
        return new TaskDetailDto(dto(task, user), params);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> comments(Long id) {
        find(id);
        return comments.findAll(Specs.<TaskComment>eq("taskId", id), Sort.by("createdOn", "commentId")).stream()
                .map(CommentDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<HistoryDto> history(Long id) {
        find(id);
        return history.findAll(Specs.<TaskHistory>eq("taskId", id), Sort.by("eventTimestamp", "historyId")).stream()
                .map(HistoryDto::from).toList();
    }

    /** {@code apex_approval.get_task_delegates}: the other potential owners, i.e. enabled MANAGER and ADMIN users. */
    @Transactional(readOnly = true)
    public List<DelegateDto> delegates(Long id) {
        return delegatesOf(find(id));
    }

    @Transactional
    public TaskActionResult claim(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.CLAIM);
        assign(task, user.username());
        event(task, "CLAIM", "Task claimed by " + user.username(), user);
        return result("Task claimed", task, user);
    }

    @Transactional
    public TaskActionResult release(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.RELEASE);
        task.setActualOwner(null);
        task.setState(TaskPolicy.UNASSIGNED);
        event(task, "RELEASE", "Task released by " + user.username(), user);
        return result("Task released - can now be claimed by others", task, user);
    }

    @Transactional
    public TaskActionResult approve(Long id, AuthenticatedUser user) {
        return complete(id, user, TaskOperation.APPROVE, WorkflowRules.OUTCOME_APPROVED, "Task approved");
    }

    @Transactional
    public TaskActionResult reject(Long id, AuthenticatedUser user) {
        return complete(id, user, TaskOperation.REJECT, WorkflowRules.OUTCOME_REJECTED, "Task rejected");
    }

    @Transactional
    public TaskActionResult delegate(Long id, String newOwner, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.DELEGATE);
        String owner = newOwner.trim().toUpperCase();
        if (delegatesOf(task).stream().noneMatch(d -> d.value().equals(owner))) {
            throw BadRequestException.field("newOwner", owner + " is not a potential owner of this task");
        }
        assign(task, owner);
        event(task, "DELEGATE", "Task delegated to " + owner + " by " + user.username(), user);
        return result("Task delegated to " + owner, task, user);
    }

    @Transactional
    public TaskActionResult setPriority(Long id, int priority, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.SET_PRIORITY);
        int old = task.getPriority();
        task.setPriority(priority);
        event(task, "SET_PRIORITY", "Task priority changed from " + old + " to " + priority, user);
        return result("Task priority changed", task, user);
    }

    @Transactional
    public TaskActionResult setDueDate(Long id, LocalDateTime dueOn, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.SET_DUE_DATE);
        task.setDueOn(dueOn);
        event(task, "SET_DUE_DATE", dueOn == null ? "Task due date removed" : "Task due date set to " + dueOn, user);
        return result("Task due date updated", task, user);
    }

    /** The task ends as CANCELLED; the workflow stays ACTIVE at "Manual Approval" and the request stays Under Review (W6). */
    @Transactional
    public TaskActionResult cancel(Long id, AuthenticatedUser user) {
        Task task = lock(id);
        require(task, user, TaskOperation.CANCEL);
        task.setState(TaskPolicy.CANCELLED);
        event(task, "CANCEL", "Task canceled by " + user.username(), user);
        return result("Task canceled", task, user);
    }

    @Transactional
    public CommentDto addComment(Long id, String text, AuthenticatedUser user) {
        Task task = find(id);
        TaskComment comment = new TaskComment();
        comment.setTaskId(task.getTaskId());
        comment.setText(text);
        comment.setCreatedBy(user.username());
        comment = comments.saveAndFlush(comment);
        event(task, "COMMENT", "Comment added by " + user.username(), user);
        return CommentDto.from(comment);
    }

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

    private List<DelegateDto> delegatesOf(Task task) {
        return users.findAll(Specs.<AppUser>in("role", List.of(Role.ADMIN, Role.MANAGER))
                        .and(Specs.eq("enabled", true)), Sort.by("username")).stream()
                .map(AppUser::getUsername)
                .filter(name -> !name.equalsIgnoreCase(task.getActualOwner()))
                .map(name -> new DelegateDto(name, name)).toList();
    }

    /** 409 when the operation is not allowed in the current state of the task (the engine error of the legacy page). */
    private void require(Task task, AuthenticatedUser user, TaskOperation operation) {
        if (!allowed(task, user).contains(operation)) {
            String owner = task.getActualOwner() == null ? "" : ", owner " + task.getActualOwner();
            throw new ConflictException("Operation " + operation + " is not allowed for " + user.username()
                    + " on task " + task.getTaskId() + " (state " + task.getState() + owner + ")");
        }
    }

    private Set<TaskOperation> allowed(Task task, AuthenticatedUser user) {
        String workflowState = task.getWorkflowId() == null ? null
                : instances.findById(task.getWorkflowId()).map(WorkflowInstance::getState).orElse(null);
        return TaskPolicy.allowed(user.role(), user.username(), task.getState(), task.getActualOwner(), workflowState,
                task.getInitiator());
    }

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
