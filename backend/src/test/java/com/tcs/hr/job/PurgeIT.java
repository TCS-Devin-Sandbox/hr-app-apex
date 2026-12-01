package com.tcs.hr.job;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tcs.hr.config.PurgeProperties;
import com.tcs.hr.support.AbstractIntegrationTest;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;

/** The @Scheduled replacement of sql/purge_tasks.sql. */
class PurgeIT extends AbstractIntegrationTest {

    private static final List<String> KEPT = List.of("employees", "departments", "jobs", "job_history", "locations",
            "countries", "regions", "app_users", "request_transitions");

    @Autowired
    private PurgeService purgeService;
    @Autowired
    private PurgeJob purgeJob;
    @Autowired
    private PurgeProperties properties;

    private Map<String, Integer> counts(List<String> tables) {
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String table : tables) {
            counts.put(table, jdbc.queryForObject("select count(*) from " + table, Integer.class));
        }
        return counts;
    }

    @Test
    void scheduleIsConfigurableAndTheJobIsOffByDefault() throws Exception {
        assertThat(properties.enabled()).isFalse();
        assertThat(properties.cron()).isEqualTo("-");
        assertThat(PurgeJob.class.getMethod("run").getAnnotation(Scheduled.class).cron()).isEqualTo("${hr.purge.cron}");
        assertThat(purgeJob.run()).isEmpty();
        assertThat(counts(PurgeService.TABLES)).containsEntry("requests", 6).containsEntry("tasks", 4)
                .containsEntry("workflow_instances", 5);
    }

    @Test
    void enabledJobDeletesAllRequestsAndOnlyDevelopmentInstancesOf101() {
        jdbc.update("update workflow_instances set is_development = true where workflow_id in (2, 3)");
        jdbc.update("update workflow_instances set application_id = 102 where workflow_id = 3");
        Map<String, Integer> keptBefore = counts(KEPT);
        Map<String, Integer> before = counts(PurgeService.TABLES);
        assertThat(before.values()).allMatch(n -> n > 0);

        Map<String, Integer> deleted = new PurgeJob(purgeService, new PurgeProperties(true, properties.cron())).run();

        assertThat(deleted).containsEntry("requests", 6).containsEntry("workflow_instances", 1)
                .containsEntry("tasks", 1);
        assertThat(new ArrayList<>(deleted.keySet())).isEqualTo(PurgeService.TABLES);
        assertThat(counts(PurgeService.TABLES)).containsEntry("requests", 0).containsEntry("workflow_instances", 4)
                .containsEntry("tasks", 3);
        assertThat(jdbc.queryForList("select workflow_id from workflow_instances order by workflow_id", Long.class))
                .containsExactly(1L, 3L, 4L, 5L);
        assertThat(jdbc.queryForList("select workflow_id from tasks order by workflow_id", Long.class))
                .containsExactly(3L, 4L, 5L);
        assertThat(counts(KEPT)).isEqualTo(keptBefore);
        // a second run finds nothing
        assertThat(purgeService.purge().values()).allMatch(n -> n == 0);
    }

    @Test
    void identitySequencesAreNotResetSoNewRequestsKeepCounting() throws Exception {
        purgeService.purge();
        mockMvc.perform(post("/api/requests?submit=true").with(asEmployee()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("employeeId", 105, "reason", "Vacation", "startDate", "2030-05-01",
                                "endDate", "2030-05-03"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.requestId").value(7))
                .andExpect(jsonPath("$.status").value("Under Review"));
        assertThat(jdbc.queryForObject("select count(*) from tasks where request_id = 7", Integer.class)).isEqualTo(1);
    }

    @Test
    void leavesActiveInstancesAndTheirTaskRecordsWhenNoDevelopmentRowsExist() {
        Map<String, Integer> before = counts(PurgeService.TABLES);
        assertThat(purgeService.purge()).containsEntry("requests", 6).containsEntry("workflow_instances", 0);
        before.put("requests", 0);
        assertThat(counts(PurgeService.TABLES)).isEqualTo(before);
    }
}
