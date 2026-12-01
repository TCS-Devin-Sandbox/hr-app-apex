package com.hrapp.requests;

import static com.hrapp.requests.TaskOperation.APPROVE;
import static com.hrapp.requests.TaskOperation.CANCEL;
import static com.hrapp.requests.TaskOperation.CLAIM;
import static com.hrapp.requests.TaskOperation.COMMENT;
import static com.hrapp.requests.TaskOperation.DELEGATE;
import static com.hrapp.requests.TaskOperation.REJECT;
import static com.hrapp.requests.TaskOperation.RELEASE;
import static com.hrapp.requests.TaskOperation.SET_DUE_DATE;
import static com.hrapp.requests.TaskOperation.SET_PRIORITY;
import static org.assertj.core.api.Assertions.assertThat;

import com.hrapp.common.security.Role;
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
                .containsExactlyInAnyOrder(COMMENT, RELEASE, APPROVE, REJECT, DELEGATE);
        assertThat(TaskPolicy.allowed(Role.MANAGER, "ALICE", "ASSIGNED", "HR_DEV", "ACTIVE")).containsExactly(COMMENT);
    }

    @Test
    void adminIsBusinessAdministrator() {
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "UNASSIGNED", null, "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, CLAIM, APPROVE, REJECT, DELEGATE, SET_PRIORITY, SET_DUE_DATE, CANCEL);
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "ASSIGNED", "HR_DEV", "ACTIVE"))
                .containsExactlyInAnyOrder(COMMENT, DELEGATE, SET_PRIORITY, SET_DUE_DATE, CANCEL);
    }

    @Test
    void closedTaskOrSuspendedWorkflowAllowsOnlyComments() {
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "COMPLETED", "HR_ADMIN", "COMPLETED")).containsExactly(COMMENT);
        assertThat(TaskPolicy.allowed(Role.ADMIN, "HR_ADMIN", "CANCELLED", null, "ACTIVE")).containsExactly(COMMENT);
        assertThat(TaskPolicy.allowed(Role.MANAGER, "HR_DEV", "ASSIGNED", "HR_DEV", "SUSPENDED")).containsExactly(COMMENT);
    }
}
