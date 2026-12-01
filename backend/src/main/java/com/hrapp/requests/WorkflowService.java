package com.hrapp.requests;

import com.hrapp.common.error.ConflictException;
import com.hrapp.common.security.Role;
import com.hrapp.common.util.DbClock;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.Request;
import com.hrapp.domain.entity.RequestStatusTransition;
import com.hrapp.domain.repository.RequestRepository;
import com.hrapp.domain.repository.RequestStatusTransitionRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

/** APEX: f101 Request Workflow, export/f101/readable/application/shared_components/workflows.yaml:450–819. */
@Service
public class WorkflowService {

    private final RequestStatusTransitionRepository transitions;
    private final RequestRepository requests;
    private final JdbcTemplate jdbc;
    private final DbClock clock;

    public WorkflowService(RequestStatusTransitionRepository transitions, RequestRepository requests,
            JdbcTemplate jdbc, DbClock clock) {
        this.transitions = transitions;
        this.requests = requests;
        this.jdbc = jdbc;
        this.clock = clock;
    }

    public TransitionTable table() {
        return TransitionTable.of(transitions.findAll());
    }

    /** Status of a stored request; 409 for a value outside the five known ones. */
    public static RequestStatus statusOf(Request request) {
        return RequestStatus.fromDbValue(request.getStatus()).orElseThrow(() -> new ConflictException(
                "Request " + request.getRequestId() + " has the unknown status '" + request.getStatus() + "'"));
    }

    /**
     * Writes the new status at once (one UPDATE per move, so the transient Submitted is really
     * stored, T6). {@code from} is null for a request created by the same call.
     */
    public Request move(Request request, RequestStatus from, RequestStatus to, TransitionTable.Trigger trigger,
            String actor, Role role, String outcome, String comment) {
        RequestStatusTransition rule = table().require(from, to, trigger);
        Role required = rule.getRequiredRole();
        if (required != null && (role == null || !role.includes(required))) {
            throw new AccessDeniedException(required.authority());
        }
        if (!guardAllows(rule.getGuard(), request, outcome)) {
            // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
            throw new ConflictException(rule.getGuard());
        }
        request.setStatus(to.dbValue());
        Request saved = requests.saveAndFlush(request);
        jdbc.update("""
                insert into request_transition_history (request_id, transition_id, actor, changed_on, comment)
                values (?, ?, ?, ?, ?)
                """, saved.getRequestId(), rule.getTransitionId(), actor, clock.now(), comment);
        return saved;
    }

    static boolean guardAllows(String guard, Request request, String outcome) {
        return switch (guard) {
            case "SAVE", "SUBMIT" -> true;
            case "SHORT_REQUEST" -> !WorkflowRules.moreThanOneDay(request.getStartDate(), request.getEndDate());
            case "LONG_REQUEST" -> WorkflowRules.moreThanOneDay(request.getStartDate(), request.getEndDate());
            case "APPROVED_OUTCOME" -> WorkflowRules.isApproved(outcome);
            case "REJECTED_OUTCOME" -> outcome != null && !WorkflowRules.isApproved(outcome);
            default -> false;
        };
    }

    /** APEX: f101 P19 History, export/f101/readable/application/pages/p00019.yaml:999. */
    public List<HistoryEntry> history(long requestId) {
        return jdbc.query("""
                select t.from_status, t.to_status, t.trigger_type, h.actor, h.changed_on, h.comment
                  from request_transition_history h
                  join request_transitions t on h.transition_id = t.transition_id
                 where h.request_id = ? order by h.history_id
                """, (rs, row) -> new HistoryEntry(rs.getString(1), rs.getString(2), rs.getString(3),
                rs.getString(4), rs.getObject(5, LocalDateTime.class), rs.getString(6)), requestId);
    }

    public record HistoryEntry(String fromStatus, String toStatus, String event, String actor,
                               LocalDateTime changedOn, String comment) { }
}
