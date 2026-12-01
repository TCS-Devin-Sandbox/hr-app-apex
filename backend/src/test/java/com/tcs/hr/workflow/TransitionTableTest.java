package com.tcs.hr.workflow;

import static com.tcs.hr.domain.RequestStatus.APPROVED;
import static com.tcs.hr.domain.RequestStatus.DRAFT;
import static com.tcs.hr.domain.RequestStatus.REJECTED;
import static com.tcs.hr.domain.RequestStatus.SUBMITTED;
import static com.tcs.hr.domain.RequestStatus.UNDER_REVIEW;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tcs.hr.exception.ConflictException;
import com.tcs.hr.domain.Request;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.domain.RequestStatusTransition;
import com.tcs.hr.repository.RequestRepository;
import com.tcs.hr.repository.RequestStatusTransitionRepository;
import com.tcs.hr.security.Role;
import com.tcs.hr.support.DbClock;
import com.tcs.hr.workflow.TransitionTable.Trigger;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class TransitionTableTest {

    private static final Pattern SEED = Pattern.compile(
            "INSERT INTO request_transitions \\(from_status, to_status, trigger_type, required_role, guard\\) VALUES(.*?);",
            Pattern.DOTALL);
    private static final Pattern ROW = Pattern.compile(
            "\\((NULL|'[^']+'), '([^']+)', '([^']+)', (NULL|'[^']+'), '([^']+)'\\)");

    private static String value(String sqlToken) {
        return sqlToken.equals("NULL") ? null : sqlToken.substring(1, sqlToken.length() - 1);
    }

    private static List<RequestStatusTransition> seededRows() {
        try (var resource = TransitionTableTest.class.getResourceAsStream("/db/migration/V2__runtime_and_transitions.sql")) {
            var seed = SEED.matcher(new String(resource.readAllBytes(), StandardCharsets.UTF_8));
            assertThat(seed.find()).as("V2 transition seed").isTrue();
            return ROW.matcher(seed.group(1)).results().map(match -> {
                var row = new RequestStatusTransition();
                row.setFromStatus(value(match.group(1)));
                row.setToStatus(match.group(2));
                row.setTriggerType(match.group(3));
                String role = value(match.group(4));
                row.setRequiredRole(role == null ? null : Role.valueOf(role));
                row.setGuard(match.group(5));
                return row;
            }).toList();
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }

    private static TransitionTable seedTable() {
        return TransitionTable.of(seededRows());
    }

    // APEX: f101 P16 Save Only / Submit Request, p00016.yaml:658–683,753–778; Request Workflow,
    // export/f101/readable/application/shared_components/workflows.yaml:450–819, via A2 and A8.
    private record Move(RequestStatus from, RequestStatus to, Trigger trigger, String guard, Role gate,
                        int days, String outcome, int deniedDays, String deniedOutcome) {}

    @ParameterizedTest
    @EnumSource(Role.class)
    void everyExportedMoveChecksTheSeededGuardAndRole(Role role) {
        var repository = mock(RequestStatusTransitionRepository.class);
        when(repository.findAll()).thenReturn(seededRows());
        var requests = mock(RequestRepository.class);
        when(requests.saveAndFlush(any(Request.class))).thenAnswer(call -> call.getArgument(0));
        var workflow = new WorkflowService(repository, requests, mock(JdbcTemplate.class), mock(DbClock.class));
        for (Move expected : List.of(
                new Move(null, DRAFT, Trigger.USER, "SAVE", Role.EMPLOYEE, 1, null, 0, null),
                new Move(DRAFT, DRAFT, Trigger.USER, "SAVE", Role.EMPLOYEE, 1, null, 0, null),
                new Move(null, SUBMITTED, Trigger.WORKFLOW, "SUBMIT", Role.EMPLOYEE, 1, null, 0, null),
                new Move(DRAFT, SUBMITTED, Trigger.WORKFLOW, "SUBMIT", Role.EMPLOYEE, 1, null, 0, null),
                new Move(SUBMITTED, APPROVED, Trigger.WORKFLOW, "SHORT_REQUEST", null, 1, null, 2, null),
                new Move(SUBMITTED, UNDER_REVIEW, Trigger.WORKFLOW, "LONG_REQUEST", null, 2, null, 1, null),
                new Move(UNDER_REVIEW, APPROVED, Trigger.TASK, "APPROVED_OUTCOME", Role.MANAGER, 2, "APPROVED", 2, "REJECTED"),
                new Move(UNDER_REVIEW, REJECTED, Trigger.TASK, "REJECTED_OUTCOME", Role.MANAGER, 2, "REJECTED", 2, "APPROVED"))) {
            var rule = workflow.table().require(expected.from(), expected.to(), expected.trigger());
            assertThat(rule.getGuard()).isEqualTo(expected.guard());
            assertThat(rule.getRequiredRole()).isEqualTo(expected.gate());
            Request request = request(expected.from(), expected.days());
            if (expected.gate() == Role.MANAGER && role == Role.EMPLOYEE) {
                assertThatThrownBy(() -> move(workflow, expected, request, role, expected.outcome()))
                        .isInstanceOf(AccessDeniedException.class);
                assertThat(request.getStatus()).isEqualTo(expected.from().dbValue());
            } else {
                assertThat(move(workflow, expected, request, role, expected.outcome()).getStatus())
                        .isEqualTo(expected.to().dbValue());
                if (expected.deniedDays() > 0) {
                    Request denied = request(expected.from(), expected.deniedDays());
                    assertThatThrownBy(() -> move(workflow, expected, denied, role, expected.deniedOutcome()))
                            .isInstanceOf(ConflictException.class).hasMessage(deniedMessage(expected.guard()));
                    assertThat(denied.getStatus()).isEqualTo(expected.from().dbValue());
                }
            }
            assertThatThrownBy(() -> workflow.move(request, expected.from(), expected.to(),
                    expected.trigger() == Trigger.USER ? Trigger.TASK : Trigger.USER, "TEST", role, null, null))
                    .isInstanceOf(ConflictException.class);
        }
    }

    // ASSUMPTION: A28
    private static String deniedMessage(String guard) {
        return switch (guard) {
            case "SHORT_REQUEST" -> "The request must span at most one day.";
            case "LONG_REQUEST" -> "The request must span more than one day.";
            case "APPROVED_OUTCOME" -> "The task outcome must be approved.";
            case "REJECTED_OUTCOME" -> "The task outcome must be present and must not be approved.";
            default -> throw new AssertionError(guard);
        };
    }

    private static Request request(RequestStatus from, int days) {
        Request request = new Request();
        request.setStatus(from == null ? null : from.dbValue());
        request.setStartDate(LocalDate.of(2030, 1, 1));
        request.setEndDate(request.getStartDate().plusDays(days - 1));
        return request;
    }

    private static Request move(WorkflowService workflow, Move expected, Request request, Role role, String outcome) {
        return workflow.move(request, expected.from(), expected.to(), expected.trigger(), "TEST", role, outcome, null);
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
                .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> table.require(null, APPROVED, Trigger.USER))
                .isInstanceOf(ConflictException.class);
    }
}
