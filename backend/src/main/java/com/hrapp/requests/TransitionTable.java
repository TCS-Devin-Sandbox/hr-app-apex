package com.hrapp.requests;

import com.hrapp.common.error.ConflictException;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.RequestStatusTransition;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

/**
 * The allowed moves of {@code requests.status}: the rows of table {@code request_status_transitions}
 * (DISCOVERY 4.2, ddl P1-1). A null "from" means the request did not exist before.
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

    private final Set<Key> allowed = new HashSet<>();

    private TransitionTable() {
    }

    public static TransitionTable of(Collection<RequestStatusTransition> rows) {
        TransitionTable table = new TransitionTable();
        for (RequestStatusTransition row : rows) {
            table.allowed.add(new Key(row.getFromStatus(), row.getToStatus(), row.getTriggerType()));
        }
        return table;
    }

    public boolean isAllowed(RequestStatus from, RequestStatus to, Trigger trigger) {
        return allowed.contains(new Key(from == null ? null : from.dbValue(), to.dbValue(), trigger.name()));
    }

    /** HTTP 409 when the move is not a row of the table. */
    public void require(RequestStatus from, RequestStatus to, Trigger trigger) {
        if (!isAllowed(from, to, trigger)) {
            throw new ConflictException("Request status transition " + (from == null ? "(new)" : from.dbValue())
                    + " -> " + to.dbValue() + " is not allowed (" + trigger + ")");
        }
    }
}
