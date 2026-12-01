package com.tcs.hr.service;

import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.dto.EmployeeDetailsDtos.ChainNode;
import com.tcs.hr.dto.EmployeeDetailsDtos.EmployeeDepartment;
import com.tcs.hr.dto.EmployeeDetailsDtos.HierarchyNode;
import com.tcs.hr.dto.EmployeeDetailsDtos.JobHistoryRow;
import com.tcs.hr.support.HrText;
import com.tcs.hr.support.Jdbc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/** Employee Hierarchy (page 4) and the regions of Employee Details (page 5). */
// APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
// APEX: f101 P5 Hierarchy region, export/f101/readable/application/pages/p00005.yaml:1268.
// APEX: f101 P5 Department region, export/f101/readable/application/pages/p00005.yaml:876.
// APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
@Service
@Transactional(readOnly = true)
public class EmployeeDetailsService {

    private record Emp(Integer id, String name, Integer managerId, String jobTitle) {
    }

    private final JdbcTemplate jdbc;

    EmployeeDetailsService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * {@code start with manager_id is null connect by prior employee_id = manager_id order siblings
     * by employee_name}: employees not reachable from a root do not appear.
     */
    // APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
    public List<HierarchyNode> hierarchy() {
        Map<Integer, List<Emp>> byManager = new HashMap<>();
        for (Emp e : employees().values()) {
            byManager.computeIfAbsent(e.managerId(), k -> new ArrayList<>()).add(e);
        }
        byManager.values().forEach(list -> list.sort(Comparator.comparing(Emp::name).thenComparing(Emp::id)));
        return children(null, 1, byManager);
    }

    // APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
    private List<HierarchyNode> children(Integer managerId, int level, Map<Integer, List<Emp>> byManager) {
        List<HierarchyNode> nodes = new ArrayList<>();
        for (Emp e : byManager.getOrDefault(managerId, List.of())) {
            List<HierarchyNode> children = children(e.id(), level + 1, byManager);
            int status = children.isEmpty() ? 0 : level == 1 ? 1 : -1;
            nodes.add(new HierarchyNode(e.id(), e.name(), e.managerId(), e.jobTitle(), level, status, children));
        }
        return nodes;
    }

    /** {@code start with employee_id = :id connect by employee_id = prior manager_id}, top first. */
    // APEX: f101 P5 Hierarchy region, export/f101/readable/application/pages/p00005.yaml:1268.
    public List<ChainNode> managementChain(Integer employeeId) {
        requireEmployee(employeeId);
        Map<Integer, Emp> all = employees();
        List<Emp> chain = new ArrayList<>();
        Set<Integer> seen = new HashSet<>();
        for (Emp e = all.get(employeeId); e != null && seen.add(e.id());
                e = e.managerId() == null ? null : all.get(e.managerId())) {
            chain.add(e);
        }
        Collections.reverse(chain);
        List<ChainNode> nodes = new ArrayList<>();
        for (Emp e : chain) {
            nodes.add(new ChainNode(e.id(), e.name() + " (" + e.jobTitle() + ")", e.managerId(), e.jobTitle(),
                    nodes.size() + 1));
        }
        return nodes;
    }

    /** Inner joins: empty when the department, its location, country or region is missing. */
    // APEX: f101 P5 Department region, export/f101/readable/application/pages/p00005.yaml:876.
    public Optional<EmployeeDepartment> department(Integer employeeId) {
        requireEmployee(employeeId);
        return jdbc.query("""
                SELECT d.department_id, d.department_name, d.manager_id, m.first_name AS m_first, m.last_name AS m_last,
                       l.street_address, l.postal_code, l.city, l.state_province, c.country_name, r.region_name
                  FROM employees e
                  JOIN departments d ON d.department_id = e.department_id
                  JOIN locations   l ON l.location_id = d.location_id
                  JOIN countries   c ON c.country_id = l.country_id
                  JOIN regions     r ON r.region_id = c.region_id
                  LEFT JOIN employees m ON m.employee_id = d.manager_id
                 WHERE e.employee_id = ?""",
                (rs, i) -> {
                    Integer managerId = Jdbc.integer(rs, "manager_id");
                    return new EmployeeDepartment(rs.getInt("department_id"), rs.getString("department_name"), managerId,
                            managerId == null ? null : HrText.fullName(rs.getString("m_first"), rs.getString("m_last")),
                            rs.getString("street_address"), rs.getString("postal_code"), rs.getString("city"),
                            rs.getString("state_province"), rs.getString("country_name"), rs.getString("region_name"));
                }, employeeId).stream().findFirst();
    }

    /** Inner join on departments: history rows without a department are not listed. */
    // APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
    public List<JobHistoryRow> jobHistory(Integer employeeId) {
        requireEmployee(employeeId);
        return jdbc.query("""
                SELECT j.job_title, d.department_name, h.start_date, h.end_date
                  FROM job_history h
                  JOIN departments d ON d.department_id = h.department_id
                  JOIN jobs        j ON j.job_id = h.job_id
                 WHERE h.employee_id = ?
                 ORDER BY h.start_date DESC""",
                (rs, i) -> {
                    var start = Jdbc.date(rs, "start_date");
                    var end = Jdbc.date(rs, "end_date");
                    return new JobHistoryRow(start, end, OracleDates.years(end, start), rs.getString("job_title"),
                            rs.getString("department_name"));
                }, employeeId);
    }

    /** Page 5 raises NO_DATA_FOUND for an unknown employee. */
    private void requireEmployee(Integer employeeId) {
        Integer count = jdbc.queryForObject("SELECT count(*) FROM employees WHERE employee_id = ?", Integer.class, employeeId);
        if (count == null || count == 0) {
            throw NotFoundException.of("Employee", employeeId);
        }
    }

    /** The rows of EMP_HIERARCHY_VIEW, with the Oracle name concatenation (a NULL first name is empty). */
    private Map<Integer, Emp> employees() {
        Map<Integer, Emp> all = new HashMap<>();
        jdbc.query("""
                SELECT e.employee_id, e.first_name, e.last_name, e.manager_id, j.job_title
                  FROM employees e JOIN jobs j ON j.job_id = e.job_id""",
                rs -> {
                    all.put(rs.getInt("employee_id"), new Emp(rs.getInt("employee_id"),
                            HrText.fullName(rs.getString("first_name"), rs.getString("last_name")),
                            Jdbc.integer(rs, "manager_id"), rs.getString("job_title")));
                });
        return all;
    }
}
