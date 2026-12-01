package com.tcs.hr.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tcs.hr.support.AbstractIntegrationTest;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/**
 * Pages 21 / 7 and the manual part of the workflow. Seed tasks: 1 UNASSIGNED (request 3),
 * 2 COMPLETED/APPROVED by ALICE (request 4), 3 COMPLETED/REJECTED by HR_ADMIN (request 5),
 * 4 ASSIGNED to HR_DEV (request 6).
 */
class TaskIT extends AbstractIntegrationTest {

    private ResultActions act(long taskId, String action, RequestPostProcessor who) throws Exception {
        return mockMvc.perform(post("/api/tasks/" + taskId + "/" + action).with(who));
    }

    private ResultActions act(long taskId, String action, RequestPostProcessor who, Object body) throws Exception {
        return mockMvc.perform(post("/api/tasks/" + taskId + "/" + action).with(who)
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private Map<String, Object> task(long id) {
        return jdbc.queryForMap("select * from tasks where task_id = ?", id);
    }

    private String requestStatus(long id) {
        return jdbc.queryForObject("select status from requests where request_id = ?", String.class, id);
    }

    private String workflowState(long requestId) {
        return jdbc.queryForObject("select state from workflow_instances where request_id = ?", String.class, requestId);
    }

    private List<String> events(long taskId) {
        return jdbc.queryForList("select event_type from task_history where task_id = ? order by history_id", String.class, taskId);
    }

    private List<String> auditTail(long requestId, int n) {
        List<String> all = jdbc.queryForList("select a.display_msg from workflow_audit a join workflow_instances w"
                + " on w.workflow_id = a.workflow_id where w.request_id = ? order by a.audit_id", String.class, requestId);
        return all.subList(all.size() - n, all.size());
    }

    // ---- list / detail -------------------------------------------------------------------

    @Test
    void myTasksAppliesParticipantScopeBeforeFilteringAndPagination() throws Exception {
        jdbc.update("insert into task_potential_owner_overrides (task_id, username, is_eligible) values (4, 'ALICE', false)");
        mockMvc.perform(get("/api/tasks").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0))
                .andExpect(jsonPath("$.content", hasSize(0)));
        mockMvc.perform(get("/api/tasks").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.content[*].taskId", contains(1, 2, 3)))
                .andExpect(jsonPath("$.content[0].subject").value("[3] Vacation requested by Diana Nguyen"))
                .andExpect(jsonPath("$.content[0].taskDefName").value("Request Approval"))
                .andExpect(jsonPath("$.content[0].stateLabel").value("Unassigned"))
                .andExpect(jsonPath("$.content[0].priorityLabel").value("Medium"))
                .andExpect(jsonPath("$.content[0].completed").value(false))
                .andExpect(jsonPath("$.content[0].allowedOperations", containsInAnyOrder("CLAIM", "APPROVE", "REJECT", "COMMENT")))
                .andExpect(jsonPath("$.content[1].completed").value(true))
                .andExpect(jsonPath("$.content[1].allowedOperations", contains("COMMENT")));
        mockMvc.perform(get("/api/tasks").param("requestId", task(4).get("request_id").toString())
                        .param("size", "1").with(asManager()))
                .andExpect(jsonPath("$.totalElements").value(0));
        for (String path : List.of("", "/comments", "/history", "/delegates")) {
            mockMvc.perform(get("/api/tasks/4" + path).with(asManager())).andExpect(status().isForbidden());
        }
        act(4, "comments", asManager(), Map.of("text", "Not a participant")).andExpect(status().isForbidden());
        act(4, "approve", asManager()).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/tasks/4").with(asUser(MANAGER_USER_2))).andExpect(status().isOk());
        mockMvc.perform(get("/api/tasks").with(asAdmin())).andExpect(jsonPath("$.totalElements").value(4));
        mockMvc.perform(get("/api/tasks")).andExpect(status().isUnauthorized());
    }

    @Test
    void listFiltersAndSorts() throws Exception {
        mockMvc.perform(get("/api/tasks?state=UNASSIGNED&state=ASSIGNED&sort=createdOn,desc").with(asManager()))
                .andExpect(jsonPath("$.content[*].taskId", contains(1, 4)));
        mockMvc.perform(get("/api/tasks?outcome=REJECTED").with(asManager()))
                .andExpect(jsonPath("$.content[*].taskId", contains(3)));
        mockMvc.perform(get("/api/tasks?actualOwner=hr_dev&type=APPROVAL&category=Request Approval&priority=3").with(asManager()))
                .andExpect(jsonPath("$.content[*].taskId", contains(4)));
        mockMvc.perform(get("/api/tasks?search=sick&size=1").with(asManager()))
                .andExpect(jsonPath("$.content[*].requestId", contains(4)));
        mockMvc.perform(get("/api/tasks?initiator=ALICE&createdFrom=2000-01-01T00:00:00").with(asManager()))
                .andExpect(jsonPath("$.content[*].taskId", contains(4)));
        mockMvc.perform(get("/api/tasks?sort=nope").with(asManager())).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/tasks?size=0").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void detailWithParametersAndAllowedOperations() throws Exception {
        mockMvc.perform(get("/api/tasks/4").with(asUser(MANAGER_USER_2)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.task.state").value("ASSIGNED"))
                .andExpect(jsonPath("$.task.actualOwner").value("HR_DEV"))
                .andExpect(jsonPath("$.task.initiator").value("ALICE"))
                .andExpect(jsonPath("$.task.allowedOperations",
                        containsInAnyOrder("RELEASE", "APPROVE", "REJECT", "DELEGATE", "COMMENT",
                                "REQUEST_INFORMATION", "UPDATE_PARAMETER")))
                .andExpect(jsonPath("$.parameters[*].label", contains("Employee", "Reason", "Start Date", "End Date")))
                .andExpect(jsonPath("$.parameters[1].value").value("Vacation"));
        mockMvc.perform(get("/api/tasks/4").with(asAdmin()))
                .andExpect(jsonPath("$.task.allowedOperations",
                        containsInAnyOrder("DELEGATE", "SET_PRIORITY", "SET_DUE_DATE", "CANCEL", "COMMENT",
                                "INVITE_PARTICIPANT", "REMOVE_PARTICIPANT", "UPDATE_PARAMETER")));
        mockMvc.perform(get("/api/tasks/999").with(asManager())).andExpect(status().isNotFound());
    }

    @Test
    void employeeIsForbiddenOnEveryTaskEndpointExceptTheList() throws Exception {
        for (String path : List.of("", "/comments", "/history", "/delegates")) {
            mockMvc.perform(get("/api/tasks/1" + path).with(asEmployee())).andExpect(status().isForbidden());
        }
        for (String action : List.of("claim", "release", "approve", "reject", "cancel")) {
            act(1, action, asEmployee()).andExpect(status().isForbidden());
        }
        act(1, "delegate", asEmployee(), Map.of("newOwner", "ALICE")).andExpect(status().isForbidden());
        act(1, "priority", asEmployee(), Map.of("priority", 1)).andExpect(status().isForbidden());
        act(1, "due-date", asEmployee(), Map.of("dueOn", "2030-01-01T10:00:00")).andExpect(status().isForbidden());
        act(1, "comments", asEmployee(), Map.of("text", "hi")).andExpect(status().isForbidden());
        act(1, "approve", request -> request).andExpect(status().isUnauthorized());
        assertThat(task(1)).containsEntry("state", "UNASSIGNED");
        assertThat(requestStatus(3)).isEqualTo("Under Review");
    }

    // ---- claim / release -----------------------------------------------------------------

    @Test
    void claimThenReleaseByTheOwner() throws Exception {
        act(1, "claim", asManager())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task claimed"))
                .andExpect(jsonPath("$.task.state").value("ASSIGNED"))
                .andExpect(jsonPath("$.task.actualOwner").value("ALICE"));
        act(1, "claim", asUser(MANAGER_USER_2)).andExpect(status().isConflict());
        act(1, "release", asUser(MANAGER_USER_2)).andExpect(status().isConflict());
        act(1, "release", asAdmin()).andExpect(status().isConflict());
        act(1, "release", asManager())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task released - can now be claimed by others"))
                .andExpect(jsonPath("$.task.state").value("UNASSIGNED"));
        assertThat(task(1).get("actual_owner")).isNull();
        assertThat(events(1)).containsExactly("CREATE", "CLAIM", "RELEASE");
        act(1, "release", asManager()).andExpect(status().isConflict());
        act(999, "claim", asManager()).andExpect(status().isNotFound());
        assertThat(requestStatus(3)).isEqualTo("Under Review");
    }

    // ---- approve / reject: Under Review -> Approved / Rejected ----------------------------

    @Test
    void approveOfAnUnassignedTaskClaimsItAndApprovesTheRequest() throws Exception {
        act(1, "approve", asManager())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task approved"))
                .andExpect(jsonPath("$.task.state").value("COMPLETED"))
                .andExpect(jsonPath("$.task.outcome").value("APPROVED"))
                .andExpect(jsonPath("$.task.actualOwner").value("ALICE"))
                .andExpect(jsonPath("$.task.allowedOperations", contains("COMMENT")));
        assertThat(requestStatus(3)).isEqualTo("Approved");
        assertThat(workflowState(3)).isEqualTo("COMPLETED");
        assertThat(events(1)).containsExactly("CREATE", "CLAIM", "APPROVE");
        assertThat(auditTail(3, 5)).containsExactly(
                "Activity \"Manual Approval\" completed: task outcome APPROVED",
                "Activity \"Approved ?\" completed: result TRUE",
                "Activity \"Request Approved\" completed: request status Under Review -> Approved",
                "Activity \"End\" completed",
                "Workflow completed");
        assertThat(jdbc.queryForList("select static_id || ':' || state from workflow_activities where workflow_id = 2"
                + " order by activity_id", String.class)).containsExactly("start:COMPLETED", "request_submitted:COMPLETED",
                "more_than_one_day:COMPLETED", "request_under_reivew:COMPLETED", "manual_approval:COMPLETED",
                "approved:COMPLETED", "request_approved:COMPLETED", "end:COMPLETED");
        assertThat(jdbc.queryForObject("select value from workflow_variables where workflow_id = 2 and static_id = 'TASK_OUTCOME'",
                String.class)).isEqualTo("APPROVED");
        assertThat(jdbc.queryForObject("select updated > created from requests where request_id = 3", Boolean.class)).isTrue();
    }

    @Test
    void rejectByTheOwnerRejectsTheRequest() throws Exception {
        act(4, "reject", asUser(MANAGER_USER_2))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task rejected"))
                .andExpect(jsonPath("$.task.outcome").value("REJECTED"));
        assertThat(requestStatus(6)).isEqualTo("Rejected");
        assertThat(workflowState(6)).isEqualTo("COMPLETED");
        assertThat(events(4)).endsWith("REJECT").doesNotContain("APPROVE");
        assertThat(auditTail(6, 4)).containsExactly(
                "Activity \"Approved ?\" completed: result FALSE",
                "Activity \"Request Rejected\" completed: request status Under Review -> Rejected",
                "Activity \"End\" completed",
                "Workflow completed");
    }

    @Test
    void adminMayDecideButTheInitiatorCannotCompleteTheirOwnRequest() throws Exception {
        act(1, "reject", asAdmin()).andExpect(status().isOk());
        assertThat(requestStatus(3)).isEqualTo("Rejected");
        // ASSUMPTION: A17. The Request Approval task definition specifies N.
        act(4, "delegate", asAdmin(), Map.of("newOwner", "alice")).andExpect(status().isOk());
        act(4, "approve", asManager()).andExpect(status().isConflict());
        assertThat(requestStatus(6)).isEqualTo("Under Review");
    }

    @Test
    void forbiddenTransitionsLeaveEverythingUnchanged() throws Exception {
        // completed tasks: Approved / Rejected are final
        for (long id : new long[] {2, 3}) {
            for (String action : List.of("approve", "reject", "claim", "release", "cancel")) {
                act(id, action, asAdmin()).andExpect(status().isConflict());
            }
        }
        assertThat(requestStatus(4)).isEqualTo("Approved");
        assertThat(requestStatus(5)).isEqualTo("Rejected");
        // a task assigned to somebody else
        act(4, "approve", asManager()).andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "Operation APPROVE is not allowed for ALICE on task 4 (state ASSIGNED, owner HR_DEV)"));
        act(4, "reject", asAdmin()).andExpect(status().isConflict());
        assertThat(requestStatus(6)).isEqualTo("Under Review");
        assertThat(task(4)).containsEntry("state", "ASSIGNED").containsEntry("actual_owner", "HR_DEV");
        // approving twice: the first user who acts decides (W8)
        act(1, "approve", asManager()).andExpect(status().isOk());
        act(1, "reject", asUser(MANAGER_USER_2)).andExpect(status().isConflict());
        act(1, "approve", asManager()).andExpect(status().isConflict());
        assertThat(requestStatus(3)).isEqualTo("Approved");
        assertThat(jdbc.queryForObject("select count(*) from workflow_audit where workflow_id = 2 and action = 'COMPLETE'",
                Integer.class)).isEqualTo(1);
    }

    @Test
    void aStatusMoveOutsideTheTransitionTableRollsTheApprovalBack() throws Exception {
        jdbc.update("update requests set status = 'Draft' where request_id = 3");
        act(1, "approve", asManager()).andExpect(status().isConflict())
                .andExpect(result -> jsonPath("$.message").value(result.getResolvedException().getMessage()).match(result));
        assertThat(requestStatus(3)).isEqualTo("Draft");
        assertThat(task(1)).containsEntry("state", "UNASSIGNED");
        assertThat(workflowState(3)).isEqualTo("ACTIVE");
        assertThat(events(1)).containsExactly("CREATE");
    }

    @Test
    void approvalOfADeletedRequestStillCompletesTaskAndWorkflow() throws Exception {
        jdbc.update("delete from requests where request_id = 3");
        act(1, "approve", asManager()).andExpect(status().isOk());
        assertThat(workflowState(3)).isEqualTo("COMPLETED");
        assertThat(auditTail(3, 3).get(0)).isEqualTo(
                "Activity \"Request Approved\" completed: request 3 no longer exists, no status written");
    }

    // ---- delegate ------------------------------------------------------------------------

    @Test
    void delegateOwnTaskAsManagerAndAnyTaskAsAdmin() throws Exception {
        mockMvc.perform(get("/api/tasks/4/delegates").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].value", contains("ALICE", "HR_ADMIN")))
                .andExpect(jsonPath("$[*].value", not(hasItem("EMPLOYEE"))));
        act(4, "delegate", asManager(), Map.of("newOwner", "ALICE")).andExpect(status().isConflict());
        act(1, "delegate", asManager(), Map.of("newOwner", "HR_DEV")).andExpect(status().isConflict());
        act(4, "delegate", asUser(MANAGER_USER_2), Map.of("newOwner", "EMPLOYEE")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("newOwner"));
        act(4, "delegate", asUser(MANAGER_USER_2), Map.of("newOwner", "")).andExpect(status().isBadRequest());
        act(4, "delegate", asUser(MANAGER_USER_2), Map.of("newOwner", "ALICE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task delegated to ALICE"))
                .andExpect(jsonPath("$.task.actualOwner").value("ALICE"))
                .andExpect(jsonPath("$.task.state").value("ASSIGNED"));
        act(1, "delegate", asAdmin(), Map.of("newOwner", "HR_DEV"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.task.actualOwner").value("HR_DEV"))
                .andExpect(jsonPath("$.task.state").value("ASSIGNED"));
        act(2, "delegate", asAdmin(), Map.of("newOwner", "HR_DEV")).andExpect(status().isConflict());
        assertThat(events(1)).containsExactly("CREATE", "DELEGATE");
    }

    @Test
    void ownerRequestsInformationAndOnlyInitiatorCanSubmit() throws Exception {
        jdbc.update("update tasks set initiator = 'EMPLOYEE' where task_id = 4");
        act(4, "request-information", asManager()).andExpect(status().isConflict());
        act(4, "request-information", asUser(MANAGER_USER_2), Map.of("text", "  Please confirm the dates.  "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Information requested"))
                .andExpect(jsonPath("$.task.state").value("INFORMATION_REQUESTED"));
        mockMvc.perform(get("/api/tasks").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].taskId", contains(4)))
                .andExpect(jsonPath("$.content[0].allowedOperations", contains("SUBMIT_INFORMATION")));
        mockMvc.perform(get("/api/tasks/4/comments").with(asEmployee()))
                .andExpect(jsonPath("$[*].text", hasItem("Please confirm the dates.")));
        act(4, "approve", asUser(MANAGER_USER_2)).andExpect(status().isConflict());
        act(4, "submit-information", asManager()).andExpect(status().isForbidden());
        act(4, "submit-information", asEmployee())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Information submitted"))
                .andExpect(jsonPath("$.task.state").value("ASSIGNED"))
                .andExpect(jsonPath("$.task.actualOwner").value("HR_DEV"));
        act(4, "submit-information", asEmployee()).andExpect(status().isConflict());
        assertThat(events(4)).endsWith("REQUEST_INFORMATION", "SUBMIT_INFORMATION");
    }

    @Test
    void participantChangesAreAdminOnlyAndChangeClaimAndDelegationEligibility() throws Exception {
        act(1, "remove-participant", asManager(), Map.of("potentialOwner", "ALICE")).andExpect(status().isForbidden());
        act(1, "invite-participant", asAdmin(), Map.of("newPotentialOwner", " "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].message").value("Please provide a new potential owner"));
        act(1, "remove-participant", asAdmin(), Map.of("potentialOwner", "ALICE"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.message").value("Participant ALICE removed from task."));
        act(1, "claim", asManager()).andExpect(status().isForbidden());
        act(1, "approve", asManager()).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/tasks/1/delegates").with(asAdmin()))
                .andExpect(jsonPath("$[*].value", not(hasItem("ALICE"))));
        act(1, "invite-participant", asAdmin(), Map.of("newPotentialOwner", "ALICE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Participant ALICE added to task as potential owner"));
        act(1, "claim", asManager()).andExpect(status().isOk());
    }

    @Test
    void updateParameterHonorsExportValidationAndUpdatableFlag() throws Exception {
        Map<String, String> input = Map.of("parameter", "REASON", "newValue", " Vacation ");
        act(4, "update-parameter", asManager(), input).andExpect(status().isConflict());
        act(4, "update-parameter", asAdmin(), Map.of("parameter", "REASON"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].message").value("Please provide a new parameter value"));
        act(4, "update-parameter", asAdmin(), input).andExpect(status().isConflict())
                .andExpect(result -> jsonPath("$.message").value(result.getResolvedException().getMessage()).match(result));
        mockMvc.perform(get("/api/tasks/4").with(asAdmin())).andExpect(jsonPath("$.updatableParameters", hasSize(0)));
        jdbc.update("update task_parameters set is_updatable = true where task_id = 4 and param_static_id = 'REASON'");
        act(4, "update-parameter", asUser(MANAGER_USER_2), Map.of("parameter", "REASON", "newValue", " Sick "))
                .andExpect(status().isOk()).andExpect(jsonPath("$.message").value("Parameter updated"));
        mockMvc.perform(get("/api/tasks/4").with(asAdmin()))
                .andExpect(jsonPath("$.updatableParameters[0].staticId").value("REASON"))
                .andExpect(jsonPath("$.updatableParameters[0].value").value("Sick"));
    }

    // ---- administrative operations (ADMIN only, S5) --------------------------------------

    @Test
    void priorityDueDateAndCancelAreAdminOnly() throws Exception {
        act(1, "priority", asManager(), Map.of("priority", 1)).andExpect(status().isForbidden());
        act(1, "due-date", asManager(), Map.of("dueOn", "2030-01-01T10:00:00")).andExpect(status().isForbidden());
        act(1, "cancel", asManager()).andExpect(status().isForbidden());

        act(1, "priority", asAdmin(), Map.of("priority", 9)).andExpect(status().isBadRequest());
        act(1, "priority", asAdmin(), Map.of()).andExpect(status().isBadRequest());
        act(1, "priority", asAdmin(), Map.of("priority", 1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task priority changed"))
                .andExpect(jsonPath("$.task.priority").value(1))
                .andExpect(jsonPath("$.task.priorityLabel").value("Urgent"));
        act(1, "due-date", asAdmin(), Map.of("dueOn", "2030-01-01T10:05:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task due date updated"))
                .andExpect(jsonPath("$.task.dueOn").value("2030-01-01T10:05:00"));
        mockMvc.perform(get("/api/tasks?dueFrom=2030-01-01T00:00:00&dueTo=2030-01-02T00:00:00").with(asManager()))
                .andExpect(jsonPath("$.content[*].taskId", contains(1)));
        act(1, "due-date", asAdmin(), Map.of("dueOn", "tomorrow")).andExpect(status().isBadRequest());
        act(2, "priority", asAdmin(), Map.of("priority", 1)).andExpect(status().isConflict());
        act(999, "priority", asAdmin(), Map.of("priority", 1)).andExpect(status().isNotFound());

        act(1, "cancel", asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Task canceled"))
                .andExpect(jsonPath("$.task.state").value("CANCELLED"));
        // W6: the workflow keeps waiting and the request stays Under Review
        assertThat(workflowState(3)).isEqualTo("ACTIVE");
        assertThat(requestStatus(3)).isEqualTo("Under Review");
        act(1, "approve", asAdmin()).andExpect(status().isConflict());
        assertThat(events(1)).containsExactly("CREATE", "SET_PRIORITY", "SET_DUE_DATE", "CANCEL");
    }

    // ---- comments / history --------------------------------------------------------------

    @Test
    void commentsAndHistory() throws Exception {
        mockMvc.perform(get("/api/tasks/4/comments").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].text").value("Checking the release calendar first."))
                .andExpect(jsonPath("$[0].createdBy").value("HR_DEV"));
        act(4, "comments", asManager(), Map.of("text", "Please decide this week."))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.commentId").isNumber())
                .andExpect(jsonPath("$.createdBy").value("ALICE"))
                .andExpect(jsonPath("$.createdOn").isString());
        act(4, "comments", asManager(), Map.of("text", " ")).andExpect(status().isBadRequest());
        act(4, "comments", asManager(), Map.of("text", "x".repeat(2001))).andExpect(status().isBadRequest());
        act(999, "comments", asManager(), Map.of("text", "x")).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/tasks/4/comments").with(asAdmin())).andExpect(jsonPath("$", hasSize(2)));
        mockMvc.perform(get("/api/tasks/4/history").with(asManager()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].eventType", contains("CREATE", "CLAIM", "COMMENT")))
                .andExpect(jsonPath("$[1].displayMsg").value("Task claimed by HR_DEV"))
                .andExpect(jsonPath("$[2].eventCreator").value("ALICE"));
        mockMvc.perform(get("/api/tasks/999/history").with(asManager())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/tasks/999/comments").with(asManager())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/tasks/999/delegates").with(asManager())).andExpect(status().isNotFound());
    }
}
