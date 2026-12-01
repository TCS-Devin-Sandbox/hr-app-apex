package com.tcs.hr.service;

import com.tcs.hr.dto.LovItem;
import com.tcs.hr.exception.NotFoundException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

/**
 * Lists of values of {@code shared_components/lovs.yaml} and the inline/static LOVs (DISCOVERY
 * 12.4). SQL LOVs are sorted by display value, ascending, nulls last, in binary order as Oracle.
 */
@Service
@Transactional(readOnly = true)
public class LovService {

    /** Static LOV of P16_REASON. */
    static final List<LovItem> REQUEST_REASONS = List.of(
            new LovItem("Maternity Leave", "Maternity Leave"),
            new LovItem("Medical Appointment", "Medical Appointment"),
            new LovItem("Sick Leave", "Sick Leave"),
            new LovItem("Vacation", "Vacation"));

    /** apex_approval.get_lov_priority; values per DISCOVERY W13. */
    static final List<LovItem> TASK_PRIORITIES = List.of(
            new LovItem(1, "Urgent"),
            new LovItem(2, "High"),
            new LovItem(3, "Medium"),
            new LovItem(4, "Low"),
            new LovItem(5, "Lowest"));

    /** apex_approval.get_lov_state, limited to the states the target produces (W13). */
    static final List<LovItem> TASK_STATES = List.of(
            new LovItem("UNASSIGNED", "Unassigned"),
            new LovItem("ASSIGNED", "Assigned"),
            new LovItem("INFORMATION_REQUESTED", "Information Requested"),
            new LovItem("COMPLETED", "Completed"),
            new LovItem("CANCELLED", "Cancelled"));

    /** apex_workflow.get_lov_workflow_state (W13). */
    static final List<LovItem> WORKFLOW_STATES = List.of(
            new LovItem("ACTIVE", "Active"),
            new LovItem("COMPLETED", "Completed"),
            new LovItem("SUSPENDED", "Suspended"),
            new LovItem("TERMINATED", "Terminated"),
            new LovItem("FAULTED", "Faulted"));

    private static final String ORDER = " ORDER BY label COLLATE \"C\" ASC NULLS LAST, value";

    private final Map<String, Supplier<List<LovItem>>> lovs = new LinkedHashMap<>();
    private final JdbcTemplate jdbc;

    LovService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
        // MANAGERS: every employee, not only those who manage someone
        lovs.put("managers", () -> numeric(
                "SELECT employee_id AS value, concat(first_name, ' ', last_name) AS label FROM employees"));
        // EMPLOYEES, f101 definition (f102 shows "id - name" ordered by id)
        lovs.put("employees", () -> numeric(
                "SELECT employee_id AS value, concat(first_name, ' ', last_name) AS label FROM employees"));
        lovs.put("departments", () -> numeric(
                "SELECT department_id AS value, department_name AS label FROM departments"));
        lovs.put("jobs", () -> text("SELECT job_id AS value, job_title AS label FROM jobs"));
        lovs.put("locations", () -> numeric("""
                SELECT l.location_id AS value,
                       concat(l.street_address, CASE WHEN l.postal_code IS NOT NULL THEN ', ' || l.postal_code END,
                              ', ', l.city, CASE WHEN l.state_province IS NOT NULL THEN ', ' || l.state_province END,
                              ', ', l.country_id) AS label
                  FROM locations l"""));
        lovs.put("countries", () -> text("SELECT country_id AS value, country_name AS label FROM countries"));
        lovs.put("request-reasons", () -> REQUEST_REASONS);
        lovs.put("task-priorities", () -> TASK_PRIORITIES);
        lovs.put("task-states", () -> TASK_STATES);
        lovs.put("workflow-states", () -> WORKFLOW_STATES);
    }

    public List<String> names() {
        return List.copyOf(lovs.keySet());
    }

    public List<LovItem> get(String name) {
        Supplier<List<LovItem>> lov = lovs.get(name);
        if (lov == null) {
            throw NotFoundException.of("List of values", name);
        }
        return lov.get();
    }

    private List<LovItem> numeric(String sql) {
        return jdbc.query("SELECT * FROM (" + sql + ") q" + ORDER,
                (rs, i) -> new LovItem(rs.getInt("value"), rs.getString("label")));
    }

    private List<LovItem> text(String sql) {
        return jdbc.query("SELECT * FROM (" + sql + ") q" + ORDER,
                (rs, i) -> new LovItem(rs.getString("value"), rs.getString("label")));
    }
}
