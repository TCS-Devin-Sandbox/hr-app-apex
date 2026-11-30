package com.hrapp.requests;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hrapp.support.AbstractIntegrationTest;
import com.hrapp.support.TestDatabase;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;

/** The @Scheduled replacement of sql/purge_tasks.sql. */
class PurgeIT extends AbstractIntegrationTest {

    private static final List<String> KEPT = List.of("employees", "departments", "jobs", "job_history", "locations",
            "countries", "regions", "app_users", "request_status_transitions");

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
        assertThat(properties.cron()).isEqualTo("0 0 3 * * *");
        assertThat(PurgeJob.class.getMethod("run").getAnnotation(Scheduled.class).cron()).isEqualTo("${hr.purge.cron}");
        assertThat(purgeJob.run()).isEmpty();
        assertThat(counts(PurgeService.TABLES)).containsEntry("requests", 6).containsEntry("tasks", 4)
                .containsEntry("workflow_instances", 5);
    }

    @Test
    void enabledJobDeletesAllRequestsWorkflowAndTaskRowsAndNothingElse() {
        Map<String, Integer> keptBefore = counts(KEPT);
        Map<String, Integer> before = counts(PurgeService.TABLES);
        assertThat(before.values()).allMatch(n -> n > 0);

        Map<String, Integer> deleted = new PurgeJob(purgeService, new PurgeProperties(true, properties.cron())).run();

        assertThat(deleted).isEqualTo(before);
        assertThat(new ArrayList<>(deleted.keySet())).isEqualTo(PurgeService.TABLES);
        assertThat(counts(PurgeService.TABLES).values()).allMatch(n -> n == 0);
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
        assertThat(jdbc.queryForObject("select count(*) from tasks", Integer.class)).isEqualTo(1);
    }

    @Test
    void javaPurgeRunsTheStatementsOfTheDdlScriptAndGivesTheSameResult() throws Exception {
        Path script = Path.of(System.getProperty("hr.ddl.dir", "../ddl")).resolve("purge_tasks.sql");
        List<String> scriptTables = new ArrayList<>();
        Matcher matcher = Pattern.compile("(?im)^\\s*DELETE\\s+FROM\\s+(\\w+)\\s*;").matcher(Files.readString(script));
        while (matcher.find()) {
            scriptTables.add(matcher.group(1).toLowerCase());
        }
        assertThat(scriptTables).isEqualTo(PurgeService.TABLES);

        Map<String, Integer> keptBefore = counts(KEPT);
        TestDatabase.runScript("purge_tasks.sql");
        assertThat(counts(PurgeService.TABLES).values()).allMatch(n -> n == 0);
        assertThat(counts(KEPT)).isEqualTo(keptBefore);
    }
}
