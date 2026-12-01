package com.tcs.hr.workflow;

import com.tcs.hr.security.Role;
import java.util.EnumSet;
import java.util.Set;

/**
 * Replacement of {@code apex_approval.is_allowed}; ADMIN is the business administrator (A2).
 */
// APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
// APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
public final class TaskPolicy {

    public static final String UNASSIGNED = "UNASSIGNED";
    public static final String ASSIGNED = "ASSIGNED";
    public static final String INFORMATION_REQUESTED = "INFORMATION_REQUESTED";
    public static final String COMPLETED = "COMPLETED";
    public static final String CANCELLED = "CANCELLED";

    private TaskPolicy() {
    }

    // APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
    public static boolean isOpen(String taskState) {
        return UNASSIGNED.equals(taskState) || ASSIGNED.equals(taskState) || INFORMATION_REQUESTED.equals(taskState);
    }

    /**
     * @param workflowState state of the task's workflow instance, null when there is none; while
     *                      it is SUSPENDED every task action except commenting is refused (W7)
     */
    // APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
    public static Set<TaskOperation> allowed(Role role, String username, String taskState, String actualOwner,
            String workflowState) {
        return allowed(role, username, taskState, actualOwner, workflowState, null);
    }

    // APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
    public static Set<TaskOperation> allowed(Role role, String username, String taskState, String actualOwner,
            String workflowState, String initiator) {
        return allowed(role, username, taskState, actualOwner, workflowState, initiator, true);
    }

    // APEX: P7 :2909, :2948, :2987, :3026, :3146; APEX_APPROVAL operation contracts.
    // ASSUMPTION: A2, A12. Use target business admin and task identities; suspend mutations with the workflow.
    // APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
    public static Set<TaskOperation> allowed(Role role, String username, String taskState, String actualOwner,
            String workflowState, String initiator, boolean potentialOwner) {
        Set<TaskOperation> ops = EnumSet.noneOf(TaskOperation.class);
        boolean suspended = RequestWorkflowEngine.STATE_SUSPENDED.equals(workflowState);
        boolean isInitiator = username != null && username.equalsIgnoreCase(initiator);
        if (role != null && isInitiator && !suspended && INFORMATION_REQUESTED.equals(taskState)) {
            ops.add(TaskOperation.SUBMIT_INFORMATION);
        }
        if (role == null || !role.includes(Role.MANAGER)) {
            return ops;
        }
        ops.add(TaskOperation.COMMENT);
        if (!isOpen(taskState) || suspended) {
            return ops;
        }
        boolean admin = role.includes(Role.ADMIN);
        boolean owner = username != null && username.equalsIgnoreCase(actualOwner);
        if (admin) {
            ops.add(TaskOperation.INVITE_PARTICIPANT);
            ops.add(TaskOperation.REMOVE_PARTICIPANT);
        }
        if (INFORMATION_REQUESTED.equals(taskState)) {
            if (admin) {
                ops.add(TaskOperation.CANCEL);
            }
            return ops;
        }
        if (UNASSIGNED.equals(taskState) && potentialOwner) {
            // approve / reject claim automatically (p_autoclaim => true).
            ops.add(TaskOperation.CLAIM);
            ops.add(TaskOperation.APPROVE);
            ops.add(TaskOperation.REJECT);
        } else if (owner) {
            ops.add(TaskOperation.RELEASE);
            ops.add(TaskOperation.APPROVE);
            ops.add(TaskOperation.REJECT);
            ops.add(TaskOperation.DELEGATE);
            if (initiator != null) {
                ops.add(TaskOperation.REQUEST_INFORMATION);
            }
        }
        if (admin || owner) {
            ops.add(TaskOperation.UPDATE_PARAMETER);
        }
        if (admin) {
            ops.add(TaskOperation.DELEGATE);
            ops.add(TaskOperation.SET_PRIORITY);
            ops.add(TaskOperation.SET_DUE_DATE);
            ops.add(TaskOperation.CANCEL);
        }
        // ASSUMPTION: A17. The task definition's N takes precedence over the conflicting workflow Yes.
        if (isInitiator) {
            ops.remove(TaskOperation.APPROVE);
            ops.remove(TaskOperation.REJECT);
        }
        return ops;
    }
}
