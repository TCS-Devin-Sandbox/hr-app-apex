package com.tcs.hr.job;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * APEX: f101 workflow reset, sql/purge_tasks.sql:1–9. Engine rows are scoped to development
 * instances of application 101; requests are deleted independently and unconditionally.
 */
// APEX: f101 workflow and task reset, sql/purge_tasks.sql:1.
@Service
public class PurgeService {

    // ASSUMPTION: A13. These target tables replace APEX runtime storage.
    public static final List<String> TABLES = List.of("task_history", "task_comments", "task_parameters", "tasks",
            "workflow_audit", "workflow_variables", "workflow_activities", "workflow_instances", "requests");

    private final JdbcTemplate jdbc;

    public PurgeService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** @return deleted row count per table, in delete order */
    // APEX: f101 workflow and task reset, sql/purge_tasks.sql:1.
    @Transactional
    public Map<String, Integer> purge() {
        Map<String, Integer> deleted = new LinkedHashMap<>();
        String developmentInstances = "select workflow_id from workflow_instances where application_id = ? and is_development";
        for (String table : List.of("task_history", "task_comments", "task_parameters")) {
            deleted.put(table, jdbc.update("delete from " + table + " where task_id in "
                    + "(select task_id from tasks where workflow_id in (" + developmentInstances + "))", 101));
        }
        for (String table : List.of("tasks", "workflow_audit", "workflow_variables", "workflow_activities")) {
            deleted.put(table, jdbc.update("delete from " + table + " where workflow_id in (" + developmentInstances + ")", 101));
        }
        deleted.put("workflow_instances", jdbc.update("delete from workflow_instances where application_id = ? and is_development", 101));
        deleted.put("requests", jdbc.update("delete from requests"));
        return deleted;
    }
}
