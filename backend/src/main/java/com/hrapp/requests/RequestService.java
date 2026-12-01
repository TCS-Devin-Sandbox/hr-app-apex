package com.hrapp.requests;

import com.hrapp.common.error.ConflictException;
import com.hrapp.common.error.NotFoundException;
import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.paging.Specs;
import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.util.RowVersion;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.Request;
import com.hrapp.domain.repository.EmployeeRepository;
import com.hrapp.domain.repository.RequestRepository;
import com.hrapp.requests.TransitionTable.Trigger;
import jakarta.persistence.criteria.JoinType;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pages 15 (Requests) and 16 (Request Form). Every authenticated role may read and write every request (S2, S8). */
@Service
public class RequestService {

    /** Primary report of page 15 sorts by REQUEST_ID descending. */
    static final SortSpec SORT = SortSpec.of("requestId", "status", "employeeId", "reason", "startDate", "endDate",
            "created", "updated").map("employeeName", "employee.firstName").defaultSort("requestId,desc");

    private final RequestRepository requests;
    private final EmployeeRepository employees;
    private final RequestStateMachine stateMachine;
    private final RequestWorkflowEngine workflow;
    private final JdbcTemplate jdbc;

    public RequestService(RequestRepository requests, EmployeeRepository employees, RequestStateMachine stateMachine,
            RequestWorkflowEngine workflow, JdbcTemplate jdbc) {
        this.requests = requests;
        this.employees = employees;
        this.stateMachine = stateMachine;
        this.workflow = workflow;
        this.jdbc = jdbc;
    }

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

    @Transactional(readOnly = true)
    public RequestDto get(Long id) {
        return RequestDto.from(find(id));
    }

    /** "Save Only" (INSERT) or "Submit Request" (INSERT-BEFORE-SUBMIT) on a new request. */
    @Transactional
    public RequestDto create(RequestInput input, boolean submit, AuthenticatedUser user) {
        if (!submit) {
            stateMachine.table().require(null, RequestStatus.DRAFT, Trigger.USER);
        }
        Request request = new Request();
        apply(request, input);
        request.setStatus(RequestStatus.DRAFT.dbValue());
        request = requests.saveAndFlush(request);
        if (submit) {
            workflow.start(request, null, user.username());
        }
        return dto(request);
    }

    /** "Save Only" (UPDATE) or "Submit Request" (UPDATE-BEFORE-SUBMIT); offered only while the request is Draft (W9). */
    @Transactional
    public RequestDto update(Long id, RequestInput input, boolean submit, AuthenticatedUser user) {
        Request request = lock(id);
        RowVersion.check(input.rowVersion(), RequestDto.version(request));
        RequestStatus current = RequestStateMachine.statusOf(request);
        if (current != RequestStatus.DRAFT) {
            throw new ConflictException("Request " + id + " is " + request.getStatus()
                    + "; only a Draft request can be saved or submitted");
        }
        stateMachine.table().require(current, RequestStatus.DRAFT, Trigger.USER);
        apply(request, input);
        request = requests.saveAndFlush(request);
        if (submit) {
            workflow.start(request, RequestStatus.DRAFT, user.username());
        }
        return dto(request);
    }

    /** Delete is offered in every status; the workflow instance and the task stay (quirk 2, W10). */
    @Transactional
    public void delete(Long id, String rowVersion) {
        Request request = lock(id);
        RowVersion.check(rowVersion, RequestDto.version(request));
        requests.delete(request);
        requests.flush();
    }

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
    private Request lock(Long id) {
        jdbc.queryForList("select request_id from requests where request_id = ? for update", Long.class, id);
        return find(id);
    }
}
