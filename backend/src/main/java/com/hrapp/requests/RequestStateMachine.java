package com.hrapp.requests;

import com.hrapp.common.error.ConflictException;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.Request;
import com.hrapp.domain.repository.RequestRepository;
import com.hrapp.domain.repository.RequestStatusTransitionRepository;
import org.springframework.stereotype.Component;

/** Changes {@code requests.status}, only along the rows of {@code request_status_transitions}. */
@Component
public class RequestStateMachine {

    private final RequestStatusTransitionRepository transitions;
    private final RequestRepository requests;

    public RequestStateMachine(RequestStatusTransitionRepository transitions, RequestRepository requests) {
        this.transitions = transitions;
        this.requests = requests;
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
    public void move(Request request, RequestStatus from, RequestStatus to, TransitionTable.Trigger trigger) {
        table().require(from, to, trigger);
        request.setStatus(to.dbValue());
        requests.saveAndFlush(request);
    }
}
