package com.hrapp.requests;

import com.hrapp.common.error.ConflictException;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.RequestStatusTransition;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

/**
 * APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450–819.
 * A null "from" means the request did not exist before.
 */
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

    public static TransitionTable of(Collection<RequestStatusTransition> rows) {
        TransitionTable table = new TransitionTable();
        for (RequestStatusTransition row : rows) {
            table.allowed.put(new Key(row.getFromStatus(), row.getToStatus(), row.getTriggerType()), row);
        }
        return table;
    }

    public boolean isAllowed(RequestStatus from, RequestStatus to, Trigger trigger) {
        return allowed.containsKey(key(from, to, trigger));
    }

    /** HTTP 409 when the move is not a row of the table. */
    public RequestStatusTransition require(RequestStatus from, RequestStatus to, Trigger trigger) {
        Key key = key(from, to, trigger);
        RequestStatusTransition rule = allowed.get(key);
        if (rule == null) {
            // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
            throw new ConflictException(key.toString());
        }
        return rule;
    }

    private static Key key(RequestStatus from, RequestStatus to, Trigger trigger) {
        return new Key(from == null ? null : from.dbValue(), to.dbValue(), trigger.name());
    }
}
