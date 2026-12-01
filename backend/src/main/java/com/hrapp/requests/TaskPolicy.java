package com.hrapp.requests;

import com.hrapp.common.security.Role;
import java.util.EnumSet;
import java.util.Set;

/**
 * Replacement of {@code apex_approval.is_allowed} with role-based participants (DISCOVERY 5.2,
 * 5.3, W11): every MANAGER and ADMIN is a potential owner, ADMIN is the business administrator.
 */
public final class TaskPolicy {

    public static final String UNASSIGNED = "UNASSIGNED";
    public static final String ASSIGNED = "ASSIGNED";
    public static final String COMPLETED = "COMPLETED";
    public static final String CANCELLED = "CANCELLED";

    private TaskPolicy() {
    }

    public static boolean isOpen(String taskState) {
        return UNASSIGNED.equals(taskState) || ASSIGNED.equals(taskState);
    }

    /**
     * @param workflowState state of the task's workflow instance, null when there is none; while
     *                      it is SUSPENDED every task action except commenting is refused (W7)
     */
    public static Set<TaskOperation> allowed(Role role, String username, String taskState, String actualOwner,
            String workflowState) {
        return allowed(role, username, taskState, actualOwner, workflowState, null);
    }

    public static Set<TaskOperation> allowed(Role role, String username, String taskState, String actualOwner,
            String workflowState, String initiator) {
        Set<TaskOperation> ops = EnumSet.noneOf(TaskOperation.class);
        if (role == null || !role.includes(Role.MANAGER)) {
            return ops;
        }
        ops.add(TaskOperation.COMMENT);
        if (!isOpen(taskState) || RequestWorkflowEngine.STATE_SUSPENDED.equals(workflowState)) {
            return ops;
        }
        boolean admin = role.includes(Role.ADMIN);
        boolean owner = username != null && username.equalsIgnoreCase(actualOwner);
        if (UNASSIGNED.equals(taskState)) {
            // approve / reject claim automatically (p_autoclaim => true).
            ops.add(TaskOperation.CLAIM);
            ops.add(TaskOperation.APPROVE);
            ops.add(TaskOperation.REJECT);
        } else if (owner) {
            ops.add(TaskOperation.RELEASE);
            ops.add(TaskOperation.APPROVE);
            ops.add(TaskOperation.REJECT);
            ops.add(TaskOperation.DELEGATE);
        }
        if (admin) {
            ops.add(TaskOperation.DELEGATE);
            ops.add(TaskOperation.SET_PRIORITY);
            ops.add(TaskOperation.SET_DUE_DATE);
            ops.add(TaskOperation.CANCEL);
        }
        // ASSUMPTION: A17. The task definition's N takes precedence over the conflicting workflow Yes.
        if (username != null && username.equalsIgnoreCase(initiator)) {
            ops.remove(TaskOperation.APPROVE);
            ops.remove(TaskOperation.REJECT);
        }
        return ops;
    }
}
