package com.tcs.hr.workflow;

import static com.tcs.hr.workflow.TaskOperation.APPROVE;
import static com.tcs.hr.workflow.TaskOperation.CANCEL;
import static com.tcs.hr.workflow.TaskOperation.CLAIM;
import static com.tcs.hr.workflow.TaskOperation.COMMENT;
import static com.tcs.hr.workflow.TaskOperation.DELEGATE;
import static com.tcs.hr.workflow.TaskOperation.INVITE_PARTICIPANT;
import static com.tcs.hr.workflow.TaskOperation.REJECT;
import static com.tcs.hr.workflow.TaskOperation.RELEASE;
import static com.tcs.hr.workflow.TaskOperation.REMOVE_PARTICIPANT;
import static com.tcs.hr.workflow.TaskOperation.SET_DUE_DATE;
import static com.tcs.hr.workflow.TaskOperation.SET_PRIORITY;
import static com.tcs.hr.workflow.TaskOperation.UPDATE_PARAMETER;
import static org.assertj.core.api.Assertions.assertThat;

import com.tcs.hr.security.Role;
import org.junit.jupiter.api.Test;

class TaskPolicyTest {

    @Test
    void employeeMayDoNothing() {
        assertThat(TaskPolicy.allowed(Role.EMPLOYEE, "EMPLOYEE", "UNASSIGNED", null, "ACTIVE")).isEmpty();
        assertThat(TaskPolicy.allowed(null, "X", "UNASSIGNED", null, "ACTIVE")).isEmpty();
    }

    @Test
    void managerOnUnassignedTask() {
        assertThat(TaskPolicy.allowed(Role.MANAGER, "ALICE", "UNASSIGNED", null, "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, CLAIM, APPROVE, REJECT);
    }

    @Test
    void managerOnOwnAndOnForeignTask() {
        assertThat(TaskPolicy.allowed(Role.MANAGER, "HR_DEV", "ASSIGNED", "HR_DEV", "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, RELEASE, APPROVE, REJECT, DELEGATE, UPDATE_PARAMETER);
        assertThat(TaskPolicy.allowed(Role.MANAGER, "ALICE", "ASSIGNED", "HR_DEV", "ACTIVE")).containsExactly(COMMENT);
    }

    @Test
    void adminIsBusinessAdministrator() {
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "UNASSIGNED", null, "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, CLAIM, APPROVE, REJECT, DELEGATE, SET_PRIORITY, SET_DUE_DATE, CANCEL,
                        INVITE_PARTICIPANT, REMOVE_PARTICIPANT, UPDATE_PARAMETER);
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "ASSIGNED", "HR_DEV", "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, DELEGATE, SET_PRIORITY, SET_DUE_DATE, CANCEL,
                        INVITE_PARTICIPANT, REMOVE_PARTICIPANT, UPDATE_PARAMETER);
    }

    @Test
    void closedTaskOrSuspendedWorkflowAllowsOnlyComments() {
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "COMPLETED", "HR_ADMIN", "COMPLETED")).containsExactly(COMMENT);
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "CANCELLED", null, "ACTIVE")).containsExactly(COMMENT);
        assertThat(TaskPolicy.allowed(Role.MANAGER, "HR_DEV", "ASSIGNED", "HR_DEV", "SUSPENDED")).containsExactly(COMMENT);
    }
}
