package com.tcs.hr.workflow;

import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.domain.RequestStatusTransition;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

/**
 * APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450–819.
 * A null "from" means the request did not exist before.
 */
// APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
public final class TransitionTable {

    /** Who causes a transition (column trigger_type). */
    public enum Trigger {
        /** Page 16 "Save Only". */
        USER,
        /** An automatic workflow activity. */
        WORKFLOW,
        /** The outcome of the approval task. */
        TASK
    }

    private record Key(String from, String to, String trigger) {
    }

    private final Map<Key, RequestStatusTransition> allowed = new HashMap<>();

    private TransitionTable() {
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    public static TransitionTable of(Collection<RequestStatusTransition> rows) {
        TransitionTable table = new TransitionTable();
        for (RequestStatusTransition row : rows) {
            table.allowed.put(new Key(row.getFromStatus(), row.getToStatus(), row.getTriggerType()), row);
        }
        return table;
    }

    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    public boolean isAllowed(RequestStatus from, RequestStatus to, Trigger trigger) {
        return allowed.containsKey(key(from, to, trigger));
    }

    /** HTTP 409 when the move is not a row of the table. */
    // APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
    // APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
    public RequestStatusTransition require(RequestStatus from, RequestStatus to, Trigger trigger) {
        Key key = key(from, to, trigger);
        RequestStatusTransition rule = allowed.get(key);
        if (rule == null) {
            // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
            // ASSUMPTION: A28
            throw new ConflictException("No request transition from " + (from == null ? "a new request" : from.dbValue())
                    + " to " + to.dbValue() + " on " + trigger + ".");
        }
        return rule;
    }

    private static Key key(RequestStatus from, RequestStatus to, Trigger trigger) {
        return new Key(from == null ? null : from.dbValue(), to.dbValue(), trigger.name());
    }
}
