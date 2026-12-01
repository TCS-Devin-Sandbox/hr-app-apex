package com.tcs.hr.workflow;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/** Constants and conditions of workflow "Request Workflow", f101 version 1.3 (DISCOVERY 4). */
// APEX: f101 P16 Request Subject parameter, export/f101/readable/application/pages/p00016.yaml:925.
// APEX: f101 Request Workflow v1.3 activities (Start through End), export/f101/readable/application/shared_components/workflows.yaml:459.
// APEX: f101 Request Workflow v1.3 More than 1 day ? switch, export/f101/readable/application/shared_components/workflows.yaml:519.
// APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
public final class WorkflowRules {

    public static final String OUTCOME_APPROVED = "APPROVED";
    public static final String OUTCOME_REJECTED = "REJECTED";

    public static final String VAR_TASK_OUTCOME = "TASK_OUTCOME";
    public static final String PARAM_REQUEST_SUBJECT = "REQUEST_SUBJECT";
    public static final String PARAM_REQUEST_ID = "REQUEST_ID";

    /** The nine activities with their legacy static ids (the typo in request_under_reivew is legacy). */
    public enum Activity {
        START("start", "Start", "Workflow Start"),
        REQUEST_SUBMITTED("request_submitted", "Request Submitted", "Execute Code"),
        MORE_THAN_ONE_DAY("more_than_one_day", "More than 1 day ?", "Switch"),
        REQUEST_UNDER_REVIEW("request_under_reivew", "Request Under Review", "Execute Code"),
        MANUAL_APPROVAL("manual_approval", "Manual Approval", "Human Task - Create"),
        APPROVED("approved", "Approved ?", "Switch"),
        REQUEST_APPROVED("request_approved", "Request Approved", "Execute Code"),
        REQUEST_REJECTED("request_rejected", "Request Rejected", "Execute Code"),
        END("end", "End", "Workflow End");

        private final String staticId;
        private final String displayName;
        private final String type;

        Activity(String staticId, String displayName, String type) {
            this.staticId = staticId;
            this.displayName = displayName;
            this.type = type;
        }

        public String staticId() {
            return staticId;
        }

        public String displayName() {
            return displayName;
        }

        public String type() {
            return type;
        }
    }

    private WorkflowRules() {
    }

    /** Inclusive calendar days, {@code trunc(end_date) - trunc(start_date) + 1}; zero or negative when end is before start. */
    // APEX: f101 Request Workflow v1.3 More than 1 day ? switch, export/f101/readable/application/shared_components/workflows.yaml:519.
    public static long inclusiveDays(LocalDate start, LocalDate end) {
        return ChronoUnit.DAYS.between(start, end) + 1;
    }

    /**
     * Switch "More than 1 day ?": {@code HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1}.
     * False (automatic approval) for one day and for an end date before the start date (quirk 1, W3).
     */
    // APEX: f101 Request Workflow v1.3 More than 1 day ? switch, export/f101/readable/application/shared_components/workflows.yaml:519.
    public static boolean moreThanOneDay(LocalDate start, LocalDate end) {
        return inclusiveDays(start, end) > 1;
    }

    /** Switch "Approved ?": anything other than APPROVED rejects (W5). */
    // APEX: f101 Request Workflow v1.3 Approved ? switch, export/f101/readable/application/shared_components/workflows.yaml:691.
    public static boolean isApproved(String taskOutcome) {
        return OUTCOME_APPROVED.equals(taskOutcome);
    }

    /** Workflow parameter REQUEST_SUBJECT of page 16; a NULL first name concatenates as empty, as in Oracle. */
    // APEX: f101 P16 Request Subject parameter, export/f101/readable/application/pages/p00016.yaml:925.
    public static String subject(Long requestId, String reason, String firstName, String lastName) {
        return "[" + requestId + "] " + reason + " requested by " + (firstName == null ? "" : firstName) + " "
                + (lastName == null ? "" : lastName);
    }
}
