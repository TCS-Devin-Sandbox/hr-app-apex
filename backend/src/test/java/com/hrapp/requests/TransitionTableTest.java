package com.hrapp.requests;

import static com.hrapp.domain.RequestStatus.APPROVED;
import static com.hrapp.domain.RequestStatus.DRAFT;
import static com.hrapp.domain.RequestStatus.REJECTED;
import static com.hrapp.domain.RequestStatus.SUBMITTED;
import static com.hrapp.domain.RequestStatus.UNDER_REVIEW;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hrapp.common.error.ConflictException;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.RequestStatusTransition;
import com.hrapp.requests.TransitionTable.Trigger;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

/** The eight rows of ddl/seed.sql (DISCOVERY 4.2); everything else is forbidden. */
class TransitionTableTest {

    private static RequestStatusTransition row(RequestStatus from, RequestStatus to, Trigger trigger) {
        RequestStatusTransition t = new RequestStatusTransition();
        t.setFromStatus(from == null ? null : from.dbValue());
        t.setToStatus(to.dbValue());
        t.setTriggerType(trigger.name());
        return t;
    }

    static TransitionTable seedTable() {
        return TransitionTable.of(List.of(
                row(null, DRAFT, Trigger.USER), row(DRAFT, DRAFT, Trigger.USER),
                row(null, SUBMITTED, Trigger.WORKFLOW), row(DRAFT, SUBMITTED, Trigger.WORKFLOW),
                row(SUBMITTED, APPROVED, Trigger.WORKFLOW), row(SUBMITTED, UNDER_REVIEW, Trigger.WORKFLOW),
                row(UNDER_REVIEW, APPROVED, Trigger.TASK), row(UNDER_REVIEW, REJECTED, Trigger.TASK)));
    }

    @Test
    void exactlyTheEightSeededMovesAreAllowed() {
        TransitionTable table = seedTable();
        List<RequestStatus> froms = new ArrayList<>(List.of(RequestStatus.values()));
        froms.add(null);
        int allowed = 0;
        for (RequestStatus from : froms) {
            for (RequestStatus to : RequestStatus.values()) {
                for (Trigger trigger : Trigger.values()) {
                    if (table.isAllowed(from, to, trigger)) {
                        allowed++;
                    }
                }
            }
        }
        assertThat(allowed).isEqualTo(8);
        assertThat(table.isAllowed(null, DRAFT, Trigger.USER)).isTrue();
        assertThat(table.isAllowed(DRAFT, SUBMITTED, Trigger.WORKFLOW)).isTrue();
        assertThat(table.isAllowed(SUBMITTED, APPROVED, Trigger.WORKFLOW)).isTrue();
        assertThat(table.isAllowed(UNDER_REVIEW, REJECTED, Trigger.TASK)).isTrue();
    }

    @Test
    void forbiddenMoves() {
        TransitionTable table = seedTable();
        assertThat(table.isAllowed(APPROVED, DRAFT, Trigger.USER)).isFalse();
        assertThat(table.isAllowed(REJECTED, SUBMITTED, Trigger.WORKFLOW)).isFalse();
        assertThat(table.isAllowed(UNDER_REVIEW, APPROVED, Trigger.WORKFLOW)).isFalse();
        assertThat(table.isAllowed(UNDER_REVIEW, APPROVED, Trigger.USER)).isFalse();
        assertThat(table.isAllowed(DRAFT, APPROVED, Trigger.TASK)).isFalse();
        assertThat(table.isAllowed(APPROVED, REJECTED, Trigger.TASK)).isFalse();
        assertThat(table.isAllowed(SUBMITTED, REJECTED, Trigger.WORKFLOW)).isFalse();
        assertThatThrownBy(() -> table.require(APPROVED, REJECTED, Trigger.TASK))
                .isInstanceOf(ConflictException.class).hasMessageContaining("Approved -> Rejected");
        assertThatThrownBy(() -> table.require(null, APPROVED, Trigger.USER))
                .isInstanceOf(ConflictException.class).hasMessageContaining("(new) -> Approved");
    }
}
