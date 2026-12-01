package com.hrapp.requests;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Port of {@code sql/purge_tasks.sql} with the statements of {@code ddl/purge_tasks.sql}, in the
 * same order and in one transaction: step 1 replaces
 * {@code apex_workflow.remove_development_instances(101)} by deleting all task and workflow rows
 * (the target has one workflow version, ddl P1-6), step 2 is {@code delete from requests}
 * (every row, whatever its status; quirk 14). Identity sequences are not reset.
 */
@Service
public class PurgeService {

    /** Tables in delete order; an integration test compares this list with ddl/purge_tasks.sql. */
    public static final List<String> TABLES = List.of("task_history", "task_comments", "task_parameters", "tasks",
            "workflow_audit", "workflow_variables", "workflow_activities", "workflow_instances", "requests");

    private final JdbcTemplate jdbc;

    public PurgeService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** @return deleted row count per table, in delete order */
    @Transactional
    public Map<String, Integer> purge() {
        Map<String, Integer> deleted = new LinkedHashMap<>();
        for (String table : TABLES) {
            deleted.put(table, jdbc.update("DELETE FROM " + table));
        }
        return deleted;
    }
}
