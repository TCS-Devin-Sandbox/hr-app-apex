package com.tcs.hr.workflow;

import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.security.Role;
import com.tcs.hr.support.DbClock;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.domain.Request;
import com.tcs.hr.domain.RequestStatusTransition;
import com.tcs.hr.repository.RequestRepository;
import com.tcs.hr.repository.RequestStatusTransitionRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

/** APEX: f101 Request Workflow, export/f101/readable/application/shared_components/workflows.yaml:450–819. */
// APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
// APEX: f101 P16 P16_STATUS, export/f101/readable/application/pages/p00016.yaml:439.
// APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
// APEX: f101 Request Workflow v1.3 More than 1 day ? switch, export/f101/readable/application/shared_components/workflows.yaml:519.
// APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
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

    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    public TransitionTable table() {
        return TransitionTable.of(transitions.findAll());
    }

    /** Status of a stored request; 409 for a value outside the five known ones. */
    // APEX: f101 P16 P16_STATUS, export/f101/readable/application/pages/p00016.yaml:439.
    public static RequestStatus statusOf(Request request) {
        // ASSUMPTION: A26
        return RequestStatus.fromDbValue(request.getStatus()).orElseThrow(() -> new ConflictException(
                "Request " + request.getRequestId() + " has the unknown status '" + request.getStatus() + "'"));
    }

    /**
     * Writes the new status at once (one UPDATE per move, so the transient Submitted is really
     * stored, T6). {@code from} is null for a request created by the same call.
     */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    public Request move(Request request, RequestStatus from, RequestStatus to, TransitionTable.Trigger trigger,
            String actor, Role role, String outcome, String comment) {
        RequestStatusTransition rule = table().require(from, to, trigger);
        Role required = rule.getRequiredRole();
        if (required != null && (role == null || !role.includes(required))) {
            throw new AccessDeniedException(required.authority());
        }
        requireGuard(rule.getGuard(), request, outcome);
        request.setStatus(to.dbValue());
        Request saved = requests.saveAndFlush(request);
        jdbc.update("""
                insert into request_transition_history (request_id, transition_id, actor, changed_on, comment)
                values (?, ?, ?, ?, ?)
                """, saved.getRequestId(), rule.getTransitionId(), actor, clock.now(), comment);
        return saved;
    }

    // APEX: f101 Request Workflow v1.3 More than 1 day ? switch, export/f101/readable/application/shared_components/workflows.yaml:519.
    // APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
    private static void requireGuard(String guard, Request request, String outcome) {
        // ASSUMPTION: A28
        String error = switch (guard) {
            case "SAVE", "SUBMIT" -> null;
            case "SHORT_REQUEST" -> WorkflowRules.moreThanOneDay(request.getStartDate(), request.getEndDate())
                    ? "The request must span at most one day." : null;
            case "LONG_REQUEST" -> WorkflowRules.moreThanOneDay(request.getStartDate(), request.getEndDate())
                    ? null : "The request must span more than one day.";
            case "APPROVED_OUTCOME" -> WorkflowRules.isApproved(outcome)
                    ? null : "The task outcome must be approved.";
            case "REJECTED_OUTCOME" -> outcome != null && !WorkflowRules.isApproved(outcome)
                    ? null : "The task outcome must be present and must not be approved.";
            default -> "The transition references an unknown workflow guard.";
        };
        if (error != null) {
            // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
            throw new ConflictException(error);
        }
    }

    // APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
    public List<HistoryEntry> history(long requestId) {
        return jdbc.query("""
                select t.from_status, t.to_status, t.trigger_type, h.actor, h.changed_on, h.comment
                  from request_transition_history h
                  join request_transitions t on h.transition_id = t.transition_id
                 where h.request_id = ? order by h.history_id
                """, (rs, row) -> new HistoryEntry(rs.getString(1), rs.getString(2), rs.getString(3),
                rs.getString(4), rs.getObject(5, LocalDateTime.class), rs.getString(6)), requestId);
    }

    // APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
    public record HistoryEntry(String fromStatus, String toStatus, String event, String actor,
                               LocalDateTime changedOn, String comment) { }
}
