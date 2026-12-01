package com.tcs.hr.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.tcs.hr.support.AbstractIntegrationTest;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Pages 15 / 16 and the automatic part of the workflow. Seed: requests 1..6, next id 7. */
class RequestIT extends AbstractIntegrationTest {

    private static Map<String, Object> body(Object employeeId, String reason, String start, String end) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("employeeId", employeeId);
        map.put("reason", reason);
        map.put("startDate", start);
        map.put("endDate", end);
        return map;
    }

    private ResultActions send(MockHttpServletRequestBuilder builder, Object body) throws Exception {
        return mockMvc.perform(builder.contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private JsonNode read(ResultActions actions) throws Exception {
        return objectMapper.readTree(actions.andReturn().getResponse().getContentAsString());
    }

    private String statusOf(long id) {
        return jdbc.queryForObject("select status from requests where request_id = ?", String.class, id);
    }

    private List<String> auditMessages(long requestId) {
        return jdbc.queryForList("select a.display_msg from workflow_audit a join workflow_instances w"
                + " on w.workflow_id = a.workflow_id where w.request_id = ? order by a.audit_id", String.class, requestId);
    }

    private List<String> activities(long requestId) {
        return jdbc.queryForList("select a.static_id || ':' || a.state from workflow_activities a join workflow_instances w"
                + " on w.workflow_id = a.workflow_id where w.request_id = ? order by a.activity_id", String.class, requestId);
    }

    // ---- list / get ----------------------------------------------------------------------

    @Test
    void listShowsAllRequestsNewestFirstForEveryRole() throws Exception {
        mockMvc.perform(get("/api/requests").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(6))
                .andExpect(jsonPath("$.content[*].requestId", contains(6, 5, 4, 3, 2, 1)))
                .andExpect(jsonPath("$.content[5].status").value("Draft"))
                .andExpect(jsonPath("$.content[5].employeeId").value(103))
                .andExpect(jsonPath("$.content[5].employeeName").value("Alexander James"))
                .andExpect(jsonPath("$.content[5].days").value(5))
                .andExpect(jsonPath("$.content[5].editable").value(true))
                .andExpect(jsonPath("$.content[0].editable").value(false))
                .andExpect(jsonPath("$.content[0].rowVersion").isString())
                .andExpect(jsonPath("$.sort", contains("requestId,desc")));
    }

    @Test
    void listFiltersSortsSearchesAndPages() throws Exception {
        mockMvc.perform(get("/api/requests?status=Under Review&status=Rejected&sort=requestId,asc").with(asManager()))
                .andExpect(jsonPath("$.content[*].requestId", contains(3, 5, 6)));
        mockMvc.perform(get("/api/requests?reason=Vacation&size=2&page=1&sort=startDate").with(asAdmin()))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].requestId").value(6));
        mockMvc.perform(get("/api/requests?employeeId=104").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].requestId", contains(2)));
        mockMvc.perform(get("/api/requests?search=maternity").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].requestId", contains(5)));
        mockMvc.perform(get("/api/requests?sort=employeeName,desc&search=under").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].status", everyItem(is("Under Review"))));
    }

    @Test
    void listRejectsUnknownSortAndBadDate() throws Exception {
        mockMvc.perform(get("/api/requests?sort=password").with(asEmployee())).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/requests?startDateFrom=yesterday").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void everyEndpointNeedsAToken() throws Exception {
        mockMvc.perform(get("/api/requests")).andExpect(status().isOk());
        mockMvc.perform(get("/api/requests/1")).andExpect(status().isOk());
        send(post("/api/requests"), body(103, "Vacation", "2030-01-01", "2030-01-01")).andExpect(status().isUnauthorized());
        send(put("/api/requests/1"), body(103, "Vacation", "2030-01-01", "2030-01-01")).andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/requests/1")).andExpect(status().isUnauthorized());
        assertThat(statusOf(1)).isEqualTo("Draft");
    }

    @Test
    void getOneAndUnknownId() throws Exception {
        mockMvc.perform(get("/api/requests/3").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Under Review"))
                .andExpect(jsonPath("$.reason").value("Vacation"))
                .andExpect(jsonPath("$.created").isString())
                .andExpect(jsonPath("$.updated").isString());
        mockMvc.perform(get("/api/requests/999").with(asEmployee()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Request 999 not found"));
    }

    @Test
    void openApiDocumentListsTheSliceEndpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/requests/{id}'].put").exists())
                .andExpect(jsonPath("$.paths['/api/tasks/{id}/approve'].post").exists())
                .andExpect(jsonPath("$.paths['/api/workflows/{id}/variables/{staticId}'].put").exists());
    }

    // ---- create --------------------------------------------------------------------------

    @Test
    void saveOnlyCreatesADraftWithoutWorkflow() throws Exception {
        send(post("/api/requests").with(asEmployee()), body(105, "Sick Leave", "2030-05-01", "2030-05-09"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.requestId").value(7))
                .andExpect(jsonPath("$.status").value("Draft"))
                .andExpect(jsonPath("$.employeeName").value("David Williams"))
                .andExpect(jsonPath("$.days").value(9))
                .andExpect(jsonPath("$.created").isString())
                .andExpect(jsonPath("$.updated").isEmpty());
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances where request_id = 7", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from tasks where request_id = 7", Integer.class)).isZero();
        mockMvc.perform(get("/api/requests/7/history").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].toStatus").value("Draft"))
                .andExpect(jsonPath("$[0].actor").value("EMPLOYEE"))
                .andExpect(jsonPath("$[0].changedOn").isString());
    }

    @Test
    void createValidatesRequiredItems() throws Exception {
        send(post("/api/requests?submit=true").with(asEmployee()), body(null, " ", null, null))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasSize(4)))
                .andExpect(jsonPath("$.errors[?(@.field == 'employeeId')].message").value(org.hamcrest.Matchers.contains("Employee must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'reason')].message").value(org.hamcrest.Matchers.contains("Reason must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'startDate')].message").value(org.hamcrest.Matchers.contains("Start Date must have some value.")))
                .andExpect(jsonPath("$.errors[?(@.field == 'endDate')].message").value(org.hamcrest.Matchers.contains("End Date must have some value.")));
        mockMvc.perform(post("/api/requests").with(asEmployee()).contentType(MediaType.APPLICATION_JSON).content("{oops"))
                .andExpect(status().isBadRequest());
        assertThat(jdbc.queryForObject("select count(*) from requests", Integer.class)).isEqualTo(6);
    }

    @Test
    void unknownEmployeeReturnsAFieldErrorAndNothingIsStored() throws Exception {
        send(post("/api/requests?submit=true").with(asEmployee()), body(99999, "Vacation", "2030-05-01", "2030-05-09"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("employeeId"))
                .andExpect(jsonPath("$.errors[0].message").value("Validation failed"));
        assertThat(jdbc.queryForObject("select count(*) from requests", Integer.class)).isEqualTo(6);
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances", Integer.class)).isEqualTo(5);
    }

    @Test
    void submitOfOneDayIsApprovedAutomaticallyWithoutTask() throws Exception {
        send(post("/api/requests?submit=true").with(asEmployee()), body(105, "Medical Appointment", "2030-05-01", "2030-05-01"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Approved"))
                .andExpect(jsonPath("$.days").value(1))
                .andExpect(jsonPath("$.editable").value(false));
        assertThat(statusOf(7)).isEqualTo("Approved");
        assertThat(activities(7)).containsExactly("start:COMPLETED", "request_submitted:COMPLETED",
                "more_than_one_day:COMPLETED", "request_approved:COMPLETED", "end:COMPLETED");
        // every transition is in the audit table, including the transient Submitted (T6)
        assertThat(auditMessages(7)).containsExactly(
                "Workflow \"[7] Medical Appointment requested by David Williams\" started",
                "Activity \"Start\" completed",
                "Activity \"Request Submitted\" completed: request status (new) -> Submitted",
                "Activity \"More than 1 day ?\" completed: result FALSE",
                "Activity \"Request Approved\" completed: request status Submitted -> Approved",
                "Activity \"End\" completed",
                "Workflow completed");
        Map<String, Object> workflow = jdbc.queryForMap("select * from workflow_instances where request_id = 7");
        assertThat(workflow).containsEntry("state", "COMPLETED").containsEntry("initiator", "EMPLOYEE")
                .containsEntry("workflow_def_name", "Request Workflow").containsEntry("workflow_version", "1.3")
                .containsEntry("title", "[7] Medical Appointment requested by David Williams");
        assertThat(jdbc.queryForList("select static_id || '=' || coalesce(value, '') from workflow_variables"
                + " where workflow_id = ? order by static_id", String.class, workflow.get("workflow_id")))
                .containsExactly("REQUEST_ID=7", "REQUEST_SUBJECT=[7] Medical Appointment requested by David Williams",
                        "TASK_OUTCOME=");
        assertThat(jdbc.queryForObject("select count(*) from tasks where request_id = 7", Integer.class)).isZero();
    }

    @Test
    void submitWithEndBeforeStartIsApprovedAutomatically() throws Exception {
        send(post("/api/requests?submit=true").with(asManager()), body(105, "Vacation", "2030-05-10", "2030-05-01"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Approved"))
                .andExpect(jsonPath("$.days").value(-8));
        assertThat(jdbc.queryForObject("select count(*) from tasks where request_id = 7", Integer.class)).isZero();
    }

    @Test
    void submitOfTwoDaysGoesUnderReviewAndCreatesTheApprovalTask() throws Exception {
        send(post("/api/requests?submit=true").with(asUser(MANAGER_USER_2)), body(105, "Vacation", "2030-05-01", "2030-05-02"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Under Review"));
        assertThat(activities(7)).containsExactly("start:COMPLETED", "request_submitted:COMPLETED",
                "more_than_one_day:COMPLETED", "request_under_reivew:COMPLETED", "manual_approval:WAITING");
        assertThat(auditMessages(7)).contains(
                "Activity \"Request Submitted\" completed: request status (new) -> Submitted",
                "Activity \"More than 1 day ?\" completed: result TRUE",
                "Activity \"Request Under Review\" completed: request status Submitted -> Under Review",
                "Activity \"Manual Approval\" is waiting for the task");
        Map<String, Object> task = jdbc.queryForMap("select * from tasks where request_id = 7");
        assertThat(task).containsEntry("state", "UNASSIGNED").containsEntry("initiator", "HR_DEV")
                .containsEntry("task_def_name", "Request Approval").containsEntry("task_type", "APPROVAL")
                .containsEntry("priority", 3).containsEntry("subject", "[7] Vacation requested by David Williams");
        assertThat(task.get("actual_owner")).isNull();
        assertThat(task.get("outcome")).isNull();
        assertThat(jdbc.queryForList("select param_static_id || '=' || param_value from task_parameters where task_id = ?"
                + " order by 1", String.class, task.get("task_id"))).containsExactly("EMPLOYEE=David Williams",
                "END_DATE=2030-05-02", "REASON=Vacation", "START_DATE=2030-05-01");
        assertThat(jdbc.queryForList("select event_type from task_history where task_id = ?", String.class,
                task.get("task_id"))).containsExactly("CREATE");
        assertThat(jdbc.queryForObject("select state from workflow_instances where request_id = 7", String.class))
                .isEqualTo("ACTIVE");
    }

    // ---- update --------------------------------------------------------------------------

    private String version(long id) throws Exception {
        return read(mockMvc.perform(get("/api/requests/" + id).with(asEmployee()))).get("rowVersion").asText();
    }

    private Map<String, Object> versioned(long id, Object employeeId, String reason, String start, String end) throws Exception {
        Map<String, Object> map = body(employeeId, reason, start, end);
        map.put("rowVersion", version(id));
        return map;
    }

    @Test
    void saveOnlyUpdatesADraftAndKeepsItDraft() throws Exception {
        JsonNode saved = read(send(put("/api/requests/1").with(asEmployee()), versioned(1, 104, "Sick Leave", "2030-06-01", "2030-06-03"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Draft"))
                .andExpect(jsonPath("$.employeeId").value(104))
                .andExpect(jsonPath("$.reason").value("Sick Leave"))
                .andExpect(jsonPath("$.days").value(3)));
        assertThat(saved.get("updated").asText()).isGreaterThan(saved.get("created").asText());
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances where request_id = 1", Integer.class)).isZero();
    }

    @Test
    void submitOfADraftStartsTheWorkflow() throws Exception {
        send(put("/api/requests/1?submit=true").with(asEmployee()), versioned(1, 103, "Vacation", "2030-06-01", "2030-06-05"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Under Review"));
        assertThat(auditMessages(1)).contains("Activity \"Request Submitted\" completed: request status Draft -> Submitted");
        assertThat(jdbc.queryForObject("select state from tasks where request_id = 1", String.class)).isEqualTo("UNASSIGNED");

        // a submitted request can no longer be saved or submitted again: one workflow instance per request (W9)
        send(put("/api/requests/1?submit=true").with(asEmployee()), versioned(1, 103, "Vacation", "2030-06-01", "2030-06-05"))
                .andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances where request_id = 1", Integer.class)).isEqualTo(1);
    }

    @Test
    void submitOfAOneDayDraftIsApproved() throws Exception {
        send(put("/api/requests/1?submit=true").with(asAdmin()), versioned(1, 103, "Vacation", "2030-06-01", "2030-06-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Approved"));
        assertThat(auditMessages(1)).contains("Activity \"Request Approved\" completed: request status Submitted -> Approved");
    }

    @Test
    void updateOfANonDraftRequestIsRefusedInEveryStatus() throws Exception {
        Map<Long, String> fixtureStatuses = Map.of(2L, "Approved", 3L, "Under Review", 4L, "Approved", 5L, "Rejected");
        for (long id : new long[] {2, 3, 4, 5}) {
            String before = fixtureStatuses.get(id);
            for (String submit : new String[] {"false", "true"}) {
                send(put("/api/requests/" + id + "?submit=" + submit).with(asAdmin()),
                        versioned(id, 103, "Vacation", "2030-06-01", "2030-06-01"))
                        .andExpect(status().isConflict())
                        // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
                        .andExpect(result -> jsonPath("$.message").value(result.getResolvedException().getMessage()).match(result));
            }
            assertThat(statusOf(id)).isEqualTo(before);
        }
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances", Integer.class)).isEqualTo(5);
    }

    @Test
    void guardFailureReturnsTheRaisedErrorAndLeavesTheRequestUnchanged() throws Exception {
        String updateGuard = "update request_transitions set guard = ?"
                + " where from_status = 'Draft' and to_status = 'Draft' and trigger_type = 'USER'";
        assertThat(jdbc.update(updateGuard, "SHORT_REQUEST")).isEqualTo(1);
        try {
            send(put("/api/requests/1").with(asAdmin()),
                    versioned(1, 103, "Vacation", "2030-06-01", "2030-06-05"))
                    .andExpect(status().isConflict())
                    // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
                    .andExpect(result -> jsonPath("$.message").value(result.getResolvedException().getMessage()).match(result));
            assertThat(statusOf(1)).isEqualTo("Draft");
            assertThat(jdbc.queryForObject("select count(*) from request_transition_history", Integer.class)).isZero();
        } finally {
            jdbc.update(updateGuard, "SAVE");
        }
    }

    @Test
    void updateChecksVersionValidationAndId() throws Exception {
        Map<String, Object> stale = body(103, "Vacation", "2030-06-01", "2030-06-05");
        send(put("/api/requests/1").with(asEmployee()), stale).andExpect(status().isConflict());
        stale.put("rowVersion", "0000");
        send(put("/api/requests/1").with(asEmployee()), stale).andExpect(status().isConflict());
        send(put("/api/requests/1").with(asEmployee()), versioned(1, null, "Vacation", null, "2030-06-05"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasSize(2)));
        send(put("/api/requests/999").with(asEmployee()), body(103, "Vacation", "2030-06-01", "2030-06-05"))
                .andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("select reason from requests where request_id = 1", String.class)).isEqualTo("Vacation");
    }

    // ---- delete --------------------------------------------------------------------------

    @Test
    void deleteWorksInEveryStatusAndKeepsWorkflowAndTask() throws Exception {
        for (long id : new long[] {1, 2, 3, 4, 5, 6}) {
            mockMvc.perform(delete("/api/requests/" + id).param("rowVersion", version(id)).with(asEmployee()))
                    .andExpect(status().isNoContent());
        }
        assertThat(jdbc.queryForObject("select count(*) from requests", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from workflow_instances", Integer.class)).isEqualTo(5);
        assertThat(jdbc.queryForObject("select count(*) from tasks", Integer.class)).isEqualTo(4);
        assertThat(jdbc.queryForObject("select state from tasks where task_id = 1", String.class)).isEqualTo("UNASSIGNED");
    }

    @Test
    void deleteChecksVersionAndId() throws Exception {
        mockMvc.perform(delete("/api/requests/1").with(asEmployee())).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/requests/1").param("rowVersion", "stale").with(asEmployee())).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/requests/999").param("rowVersion", "x").with(asEmployee())).andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("select count(*) from requests", Integer.class)).isEqualTo(6);
    }
}
