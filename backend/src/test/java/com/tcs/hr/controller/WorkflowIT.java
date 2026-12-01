package com.tcs.hr.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
 * Pages 18 / 19. Seed instances: 1 COMPLETED (request 2, automatic), 2 ACTIVE (request 3, task 1),
 * 3 COMPLETED (request 4), 4 COMPLETED (request 5), 5 ACTIVE (request 6, task 4).
 */
class WorkflowIT extends AbstractIntegrationTest {

    private ResultActions act(long id, String action, RequestPostProcessor who) throws Exception {
        return mockMvc.perform(post("/api/workflows/" + id + "/" + action).with(who));
    }

    private ResultActions setVariable(long id, String staticId, Object body, RequestPostProcessor who) throws Exception {
        return mockMvc.perform(put("/api/workflows/" + id + "/variables/" + staticId).with(who)
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    private String state(long id) {
        return jdbc.queryForObject("select state from workflow_instances where workflow_id = ?", String.class, id);
    }

    @Test
    void consoleIsAdminOnly() throws Exception {
        for (RequestPostProcessor who : List.of(asManager(), asEmployee())) {
            mockMvc.perform(get("/api/workflows").with(who)).andExpect(status().isForbidden());
            mockMvc.perform(get("/api/workflows/2").with(who)).andExpect(status().isForbidden());
            mockMvc.perform(get("/api/workflows/2/activities/1/audit").with(who)).andExpect(status().isForbidden());
            for (String action : List.of("suspend", "resume", "terminate", "retry")) {
                act(2, action, who).andExpect(status().isForbidden());
            }
            setVariable(2, "TASK_OUTCOME", Map.of("value", "APPROVED"), who).andExpect(status().isForbidden());
        }
        mockMvc.perform(get("/api/workflows")).andExpect(status().isUnauthorized());
        act(2, "terminate", request -> request).andExpect(status().isUnauthorized());
        assertThat(state(2)).isEqualTo("ACTIVE");
    }

    @Test
    void listWithFiltersAndSort() throws Exception {
        mockMvc.perform(get("/api/workflows").with(asAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.content[0].workflowId").value(2))
                .andExpect(jsonPath("$.content[0].workflowDefName").value("Request Workflow"))
                .andExpect(jsonPath("$.content[0].workflowVersion").value("1.3"))
                .andExpect(jsonPath("$.content[0].stateLabel").value("Active"))
                .andExpect(jsonPath("$.content[0].allowedOperations",
                        containsInAnyOrder("SUSPEND", "TERMINATE", "UPDATE_VARIABLE")))
                .andExpect(jsonPath("$.sort", contains("lastUpdatedOn,desc", "workflowId,desc")));
        mockMvc.perform(get("/api/workflows?state=ACTIVE&sort=createdOn,desc").with(asAdmin()))
                .andExpect(jsonPath("$.content[*].workflowId", contains(2, 5)));
        mockMvc.perform(get("/api/workflows?initiator=HR_DEV&initiator=ALICE&sort=workflowId").with(asAdmin()))
                .andExpect(jsonPath("$.content[*].workflowId", contains(4, 5)));
        mockMvc.perform(get("/api/workflows?search=maternity&type=Request Workflow").with(asAdmin()))
                .andExpect(jsonPath("$.content[*].requestId", contains(5)))
                .andExpect(jsonPath("$.content[0].allowedOperations", hasSize(0)));
        mockMvc.perform(get("/api/workflows?requestId=4&size=1").with(asAdmin()))
                .andExpect(jsonPath("$.content[*].workflowId", contains(3)));
        mockMvc.perform(get("/api/workflows?sort=bad").with(asAdmin())).andExpect(status().isBadRequest());
    }

    @Test
    void detailShowsActivitiesVariablesParametersAndHistory() throws Exception {
        mockMvc.perform(get("/api/workflows/3").with(asAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.workflow.title").value("[4] Sick Leave requested by John Chen"))
                .andExpect(jsonPath("$.workflow.state").value("COMPLETED"))
                .andExpect(jsonPath("$.activities", hasSize(8)))
                .andExpect(jsonPath("$.activities[0].name").value("Start"))
                .andExpect(jsonPath("$.activities[0].badgeText").value("Completed"))
                .andExpect(jsonPath("$.activities[0].badgeState").value("success"))
                .andExpect(jsonPath("$.variables[*].staticId", contains("TASK_OUTCOME")))
                .andExpect(jsonPath("$.variables[0].value").value("APPROVED"))
                .andExpect(jsonPath("$.parameters[*].label", contains("Request Id", "Request Subject")))
                .andExpect(jsonPath("$.parameters[0].value").value("4"))
                .andExpect(jsonPath("$.history[*].action", contains("CREATE", "COMPLETE")));
        mockMvc.perform(get("/api/workflows/2").with(asAdmin()))
                .andExpect(jsonPath("$.activities[4].staticId").value("manual_approval"))
                .andExpect(jsonPath("$.activities[4].state").value("WAITING"))
                .andExpect(jsonPath("$.activities[4].badgeState").value("danger"));
        mockMvc.perform(get("/api/workflows/999").with(asAdmin())).andExpect(status().isNotFound());
    }

    @Test
    void activityAudit() throws Exception {
        Long waiting = jdbc.queryForObject("select activity_id from workflow_activities where workflow_id = 2"
                + " and static_id = 'manual_approval'", Long.class);
        mockMvc.perform(get("/api/workflows/2/activities/" + waiting + "/audit").with(asAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].action", contains("WAIT_ACTIVITY")))
                .andExpect(jsonPath("$[0].displayMsg").value("Activity \"Manual Approval\" is waiting for the task"));
        // an activity of another instance, an unknown instance
        mockMvc.perform(get("/api/workflows/3/activities/" + waiting + "/audit").with(asAdmin())).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/workflows/999/activities/1/audit").with(asAdmin())).andExpect(status().isNotFound());
    }

    @Test
    void suspendBlocksTaskActionsUntilResume() throws Exception {
        act(2, "suspend", asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Workflow suspended"))
                .andExpect(jsonPath("$.workflow.state").value("SUSPENDED"))
                .andExpect(jsonPath("$.workflow.allowedOperations",
                        containsInAnyOrder("RESUME", "TERMINATE", "UPDATE_VARIABLE")));
        act(2, "suspend", asAdmin()).andExpect(status().isConflict());
        mockMvc.perform(post("/api/tasks/1/approve").with(asManager())).andExpect(status().isConflict());
        mockMvc.perform(post("/api/tasks/1/claim").with(asManager())).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select status from requests where request_id = 3", String.class)).isEqualTo("Under Review");

        act(2, "resume", asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Workflow resumed"))
                .andExpect(jsonPath("$.workflow.state").value("ACTIVE"));
        act(2, "resume", asAdmin()).andExpect(status().isConflict());
        mockMvc.perform(post("/api/tasks/1/approve").with(asManager())).andExpect(status().isOk());
        assertThat(state(2)).isEqualTo("COMPLETED");
        mockMvc.perform(get("/api/workflows/2").with(asAdmin()))
                .andExpect(jsonPath("$.history[*].action", contains("CREATE", "SUSPEND", "RESUME", "COMPLETE")))
                .andExpect(jsonPath("$.history[1].createdBy").value("HR_ADMIN"));
    }

    @Test
    void terminateCancelsTheOpenTaskAndKeepsTheRequestStatus() throws Exception {
        act(5, "terminate", asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Workflow terminated"))
                .andExpect(jsonPath("$.workflow.state").value("TERMINATED"))
                .andExpect(jsonPath("$.workflow.allowedOperations", hasSize(0)));
        assertThat(jdbc.queryForObject("select state from tasks where task_id = 4", String.class)).isEqualTo("CANCELLED");
        assertThat(jdbc.queryForObject("select status from requests where request_id = 6", String.class)).isEqualTo("Under Review");
        assertThat(jdbc.queryForObject("select state from workflow_activities where workflow_id = 5"
                + " and static_id = 'manual_approval'", String.class)).isEqualTo("TERMINATED");
        assertThat(jdbc.queryForList("select event_type from task_history where task_id = 4 order by history_id", String.class))
                .endsWith("CANCEL");
        mockMvc.perform(post("/api/tasks/4/approve").with(asUser(MANAGER_USER_2))).andExpect(status().isConflict());
        for (String action : List.of("terminate", "suspend", "resume", "retry")) {
            act(5, action, asAdmin()).andExpect(status().isConflict());
        }
        // completed instances are final
        for (String action : List.of("terminate", "suspend", "resume", "retry")) {
            act(1, action, asAdmin()).andExpect(status().isConflict());
        }
        act(999, "terminate", asAdmin()).andExpect(status().isNotFound());
    }

    @Test
    void retryIsOfferedOnlyForAFaultedInstance() throws Exception {
        act(2, "retry", asAdmin()).andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Operation RETRY is not allowed for workflow 2 in state ACTIVE"));
        jdbc.update("update workflow_instances set state = 'FAULTED' where workflow_id = 2");
        jdbc.update("update workflow_activities set state = 'FAULTED', error_message = 'ORA-00001' where workflow_id = 2"
                + " and static_id = 'manual_approval'");
        mockMvc.perform(get("/api/workflows/2").with(asAdmin()))
                .andExpect(jsonPath("$.workflow.allowedOperations", containsInAnyOrder("RETRY", "TERMINATE", "UPDATE_VARIABLE")));
        act(2, "retry", asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Workflow retried"))
                .andExpect(jsonPath("$.workflow.state").value("ACTIVE"));
        assertThat(jdbc.queryForMap("select state, retry_count, error_message from workflow_activities where workflow_id = 2"
                + " and static_id = 'manual_approval'")).containsEntry("state", "WAITING").containsEntry("retry_count", 1)
                .containsEntry("error_message", null);
    }

    @Test
    void updateVariable() throws Exception {
        setVariable(2, "TASK_OUTCOME", Map.of("value", "  REJECTED "), asAdmin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.staticId").value("TASK_OUTCOME"))
                .andExpect(jsonPath("$.value").value("REJECTED"));
        mockMvc.perform(get("/api/workflows/2").with(asAdmin()))
                .andExpect(jsonPath("$.variables[0].value").value("REJECTED"))
                .andExpect(jsonPath("$.history[1].action").value("UPDATE_VARIABLE"))
                .andExpect(jsonPath("$.history[1].displayMsg").value("Variable \"Task Outcome\" changed from (null) to \"REJECTED\""));
        // the variable is overwritten by the real task outcome
        mockMvc.perform(post("/api/tasks/1/approve").with(asManager())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select status from requests where request_id = 3", String.class)).isEqualTo("Approved");

        setVariable(5, "TASK_OUTCOME", Map.of("value", "x".repeat(4001)), asAdmin()).andExpect(status().isBadRequest());
        setVariable(5, "REQUEST_ID", Map.of("value", "1"), asAdmin()).andExpect(status().isNotFound());
        setVariable(5, "NOPE", Map.of("value", "1"), asAdmin()).andExpect(status().isNotFound());
        setVariable(999, "TASK_OUTCOME", Map.of("value", "1"), asAdmin()).andExpect(status().isNotFound());
        setVariable(3, "TASK_OUTCOME", Map.of("value", "REJECTED"), asAdmin()).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select value from workflow_variables where workflow_id = 3 and static_id = 'TASK_OUTCOME'",
                String.class)).isEqualTo("APPROVED");
    }
}
