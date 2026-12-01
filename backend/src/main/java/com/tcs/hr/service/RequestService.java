package com.tcs.hr.service;

import com.tcs.hr.domain.Request;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.dto.RequestDto;
import com.tcs.hr.dto.RequestInput;
import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.repository.RequestRepository;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.support.RowVersion;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import com.tcs.hr.workflow.RequestWorkflowEngine;
import com.tcs.hr.workflow.TransitionTable.Trigger;
import com.tcs.hr.workflow.WorkflowService;
import jakarta.persistence.criteria.JoinType;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pages 15 (Requests) and 16 (Request Form). Every authenticated role may read and write every request (S2, S8). */
// APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
// APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
// APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
// APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
// APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
@Service
public class RequestService {

    /** Primary report of page 15 sorts by REQUEST_ID descending. */
    static final SortSpec SORT = SortSpec.of("requestId", "status", "employeeId", "reason", "startDate", "endDate",
            "created", "updated").map("employeeName", "employee.firstName").defaultSort("requestId,desc");

    private final RequestRepository requests;
    private final EmployeeRepository employees;
    private final WorkflowService stateMachine;
    private final RequestWorkflowEngine workflow;
    private final JdbcTemplate jdbc;

    public RequestService(RequestRepository requests, EmployeeRepository employees, WorkflowService stateMachine,
            RequestWorkflowEngine workflow, JdbcTemplate jdbc) {
        this.requests = requests;
        this.employees = employees;
        this.stateMachine = stateMachine;
        this.workflow = workflow;
        this.jdbc = jdbc;
    }

    // APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
    @Transactional(readOnly = true)
    public PageResponse<RequestDto> list(PageQuery query, List<String> status, Integer employeeId, String reason,
            LocalDate startDateFrom, LocalDate startDateTo, LocalDate endDateFrom, LocalDate endDateTo) {
        Specification<Request> fetchEmployee = (root, q, cb) -> {
            if (q.getResultType() == Request.class) {
                root.fetch("employee", JoinType.LEFT);
            }
            return cb.conjunction();
        };
        Specification<Request> spec = fetchEmployee
                .and(Specs.in("status", status))
                .and(Specs.eq("employeeId", employeeId))
                .and(Specs.eq("reason", reason))
                .and(Specs.between("startDate", startDateFrom, startDateTo))
                .and(Specs.between("endDate", endDateFrom, endDateTo))
                .and(Specs.contains(query.searchText(), "requestId", "status", "reason", "employee.firstName",
                        "employee.lastName"));
        return PageResponse.of(requests.findAll(spec, query.toPageable(SORT)), RequestDto::from);
    }

    // APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
    @Transactional(readOnly = true)
    public RequestDto get(Long id) {
        return RequestDto.from(find(id));
    }

    /** "Save Only" (INSERT) or "Submit Request" (INSERT-BEFORE-SUBMIT) on a new request. */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
    @Transactional
    public RequestDto create(RequestInput input, boolean submit, AuthenticatedUser user) {
        Request request = new Request();
        apply(request, input);
        if (submit) {
            request = requests.saveAndFlush(request);
            workflow.start(request, null, user);
        } else {
            request = stateMachine.move(request, null, RequestStatus.DRAFT, Trigger.USER,
                    user.username(), user.role(), null, null);
        }
        return dto(request);
    }

    /** "Save Only" (UPDATE) or "Submit Request" (UPDATE-BEFORE-SUBMIT); offered only while the request is Draft (W9). */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 P16 Request Workflow process, export/f101/readable/application/pages/p00016.yaml:897.
    @Transactional
    public RequestDto update(Long id, RequestInput input, boolean submit, AuthenticatedUser user) {
        Request request = lock(id);
        RowVersion.check(input.rowVersion(), RequestDto.version(request));
        RequestStatus current = WorkflowService.statusOf(request);
        apply(request, input);
        if (submit) {
            workflow.start(request, current, user);
        } else {
            request = stateMachine.move(request, current, RequestStatus.DRAFT, Trigger.USER,
                    user.username(), user.role(), null, null);
        }
        return dto(request);
    }

    // APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
    @Transactional(readOnly = true)
    public List<WorkflowService.HistoryEntry> history(Long id) {
        find(id);
        return stateMachine.history(id);
    }

    /** Delete is offered in every status; the workflow instance and the task stay (quirk 2, W10). */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    @Transactional
    public void delete(Long id, String rowVersion) {
        Request request = lock(id);
        RowVersion.check(rowVersion, RequestDto.version(request));
        requests.delete(request);
        requests.flush();
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    private static void apply(Request request, RequestInput input) {
        request.setEmployeeId(input.employeeId());
        request.setReason(input.reason());
        request.setStartDate(input.startDate());
        request.setEndDate(input.endDate());
    }

    private RequestDto dto(Request request) {
        return RequestDto.from(request, employees.findById(request.getEmployeeId()).orElse(null));
    }

    private Request find(Long id) {
        return requests.findById(id).orElseThrow(() -> NotFoundException.of("Request", id));
    }

    /** "Lock row" of the form's DML process. */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    private Request lock(Long id) {
        jdbc.queryForList("select request_id from requests where request_id = ? for update", Long.class, id);
        return find(id);
    }
}
