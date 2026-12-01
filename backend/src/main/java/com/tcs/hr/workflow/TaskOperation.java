package com.tcs.hr.workflow;

/** Operations of pages 21 and 7 that are ported. */
// APEX: f101 P7 task button authorization conditions, export/f101/readable/application/pages/p00007.yaml:2909.
public enum TaskOperation {
    CLAIM, RELEASE, APPROVE, REJECT, DELEGATE, SET_PRIORITY, SET_DUE_DATE, CANCEL, COMMENT,
    REQUEST_INFORMATION, SUBMIT_INFORMATION, INVITE_PARTICIPANT, REMOVE_PARTICIPANT, UPDATE_PARAMETER
}
