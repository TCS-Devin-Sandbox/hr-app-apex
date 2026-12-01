package com.tcs.hr.service;

import com.tcs.hr.dto.DashboardDtos.DepartmentCount;
import com.tcs.hr.dto.DashboardDtos.HireYearCount;
import com.tcs.hr.dto.DashboardDtos.JobAverageSalary;
import com.tcs.hr.dto.DashboardDtos.JobCount;
import com.tcs.hr.dto.DashboardDtos.JobEmployeeCount;
import com.tcs.hr.dto.DashboardDtos.JobSalaryRange;
import com.tcs.hr.dto.DashboardDtos.KpiCard;
import com.tcs.hr.dto.DashboardDtos.SalaryDistribution;
import com.tcs.hr.dto.DashboardDtos.SalaryGrowthPoint;
import com.tcs.hr.dto.DashboardDtos.SalaryGrowthSeries;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Year;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The region queries of APEX pages 1 (Home) and 9 (Charts), ported to PostgreSQL. Hard-coded
 * values (departments, year 2014, count > 2) are kept as they are (DISCOVERY T7, quirks 6 and 18).
 */
// APEX: f101 P1 KPI Cards region, export/f101/readable/application/pages/p00001.yaml:797.
// APEX: f101 P1 Employees Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:41.
// APEX: f101 P1 Employees Distribution by Job Title region, export/f101/readable/application/pages/p00001.yaml:678.
// APEX: f101 P1 Employees by Hire Date region, export/f101/readable/application/pages/p00001.yaml:1073.
// APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
// APEX: f101 P1 Salary Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:910.
// APEX: f101 P9 Percentage of Employees by Job Title region, export/f101/readable/application/pages/p00009.yaml:84.
// APEX: f101 P9 Average Salary by Job Title region, export/f101/readable/application/pages/p00009.yaml:195.
// APEX: f101 P9 Salary Range for Each Job region, export/f101/readable/application/pages/p00009.yaml:359.
@Service
@Transactional(readOnly = true)
public class DashboardService {

    /** Series of "Salary Growth Over the Years by Department" in execution order: Finance, IT, Purchasing, Shipping, Sales. */
    static final List<Integer> SALARY_GROWTH_DEPARTMENTS = List.of(100, 60, 30, 50, 80);

    // "Departments" counts distinct department ids of EMPLOYEES, not rows of DEPARTMENTS (quirk 6).
    // Oracle FML999G999G999G990 = currency symbol + thousands separators, no padding (U5).
    static final String KPI_SQL = """
            SELECT 'Total Employees' AS title, count(*)::text AS value, 'fa fa-users' AS icon, NULL AS link
              FROM employees
            UNION ALL
            SELECT 'Departments', count(DISTINCT department_id)::text, 'fa fa-building-o', NULL
              FROM employees
            UNION ALL
            SELECT 'Average Salary', '$' || to_char(round(avg(salary), 0), 'FM999,999,999,990'), 'fa fa-money-bag', NULL
              FROM employees
            UNION ALL
            SELECT 'New Hires This Year', count(*)::text, 'fa fa-briefcase', NULL
              FROM employees
             WHERE extract(year FROM hire_date) = ?
            """;

    static final String BY_DEPARTMENT_SQL = """
            SELECT d.department_name, d.department_id, count(DISTINCT e.employee_id) AS total_employees
              FROM employees e
              JOIN departments d ON e.department_id = d.department_id
             GROUP BY d.department_name, d.department_id
             ORDER BY d.department_name, d.department_id
            """;

    static final String BY_JOB_SQL = """
            SELECT j.job_title, j.job_id, count(DISTINCT e.employee_id) AS total_employees
              FROM employees e
              JOIN jobs j ON e.job_id = j.job_id
             GROUP BY j.job_title, j.job_id
             ORDER BY 3 ASC, j.job_title, j.job_id
            """;

    static final String BY_HIRE_YEAR_SQL = """
            SELECT extract(year FROM e.hire_date)::int AS year, count(DISTINCT e.employee_id) AS total_employees
              FROM employees e
             GROUP BY extract(year FROM e.hire_date)
            HAVING extract(year FROM e.hire_date) >= 2014
             ORDER BY year ASC
            """;

    // Year generator: add_months(trunc(sysdate,'YEAR'), -12*level+1) for level 1..10, i.e. the ten
    // years before the current year. The value is a running total of today's salaries by hire year.
    static final String SALARY_GROWTH_SQL = """
            SELECT x.year::int AS year, x.department_id, x.department_name, h.sum_salary,
                   sum(coalesce(h.sum_salary, 0)) OVER (
                       PARTITION BY x.department_id
                       ORDER BY x.year::int
                       ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative_salary
              FROM (SELECT y.year, d.department_id, d.department_name
                      FROM (SELECT year::text
                              FROM generate_series(?, ?) AS year) y
                     CROSS JOIN departments d) x
              LEFT JOIN (SELECT e.department_id,
                                to_char(extract(year FROM e.hire_date), 'FM9999') AS year,
                                sum(e.salary) AS sum_salary
                           FROM employees e
                          GROUP BY e.department_id, to_char(extract(year FROM e.hire_date), 'FM9999')) h
                     ON x.year = h.year AND x.department_id = h.department_id
             WHERE x.department_id IN (100, 60, 30, 50, 80)
             ORDER BY x.year ASC, x.department_name ASC
            """;

    static final String SALARY_DISTRIBUTION_SQL = """
            SELECT d.department_name,
                   min(e.salary) AS min_salary,
                   max(e.salary) AS max_salary,
                   round(percentile_cont(0.5) WITHIN GROUP (ORDER BY e.salary)::numeric) AS median_salary,
                   round(avg(e.salary)) AS average_salary
              FROM employees e
              JOIN departments d ON d.department_id = e.department_id
             GROUP BY d.department_name
            HAVING count(employee_id) > 2
             ORDER BY d.department_name ASC
            """;

    static final String CHART_EMPLOYEES_BY_JOB_SQL = """
            SELECT j.job_title, count(e.employee_id) AS employee_count
              FROM employees e
              JOIN jobs j ON e.job_id = j.job_id
             GROUP BY j.job_title
             ORDER BY j.job_title
            """;

    static final String CHART_AVERAGE_SALARY_SQL = """
            SELECT j.job_title, avg(e.salary) AS average_salary
              FROM employees e
              JOIN jobs j ON e.job_id = j.job_id
             GROUP BY j.job_title
             ORDER BY j.job_title
            """;

    // Salary band of JOBS, not the actual employee salaries.
    static final String CHART_SALARY_RANGE_SQL = """
            SELECT j.job_title, j.min_salary, j.max_salary
              FROM jobs j
             ORDER BY j.job_title, j.job_id
            """;

    private final JdbcTemplate jdbc;
    private final Clock clock;

    public DashboardService(JdbcTemplate jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    // APEX: f101 P1 KPI Cards, export/f101/readable/application/pages/p00001.yaml:797–845.
    // APEX: f101 P1 KPI Cards region, export/f101/readable/application/pages/p00001.yaml:797.
    public List<KpiCard> kpis() {
        return jdbc.query(KPI_SQL, (rs, i) -> new KpiCard(rs.getString("title"), rs.getString("value"),
                rs.getString("icon"), rs.getString("link")), Year.now(clock).getValue());
    }

    // APEX: f101 P1 Employees Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:41.
    public List<DepartmentCount> employeesByDepartment() {
        return jdbc.query(BY_DEPARTMENT_SQL, (rs, i) -> new DepartmentCount(rs.getInt("department_id"),
                rs.getString("department_name"), rs.getLong("total_employees")));
    }

    // APEX: f101 P1 Employees Distribution by Job Title region, export/f101/readable/application/pages/p00001.yaml:678.
    public List<JobCount> employeesByJob() {
        return jdbc.query(BY_JOB_SQL, (rs, i) -> new JobCount(rs.getString("job_id"), rs.getString("job_title"),
                rs.getLong("total_employees")));
    }

    // APEX: f101 P1 Employees by Hire Date region, export/f101/readable/application/pages/p00001.yaml:1073.
    public List<HireYearCount> employeesByHireYear() {
        return jdbc.query(BY_HIRE_YEAR_SQL, (rs, i) -> new HireYearCount(rs.getInt("year"), rs.getLong("total_employees")));
    }

    // APEX: f101 P1 Salary Growth Over the Years by Department, export/f101/readable/application/pages/p00001.yaml:249–590.
    // APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
    public List<SalaryGrowthSeries> salaryGrowth() {
        Map<Integer, String> names = new LinkedHashMap<>();
        Map<Integer, List<SalaryGrowthPoint>> points = new LinkedHashMap<>();
        int year = Year.now(clock).getValue();
        jdbc.query(SALARY_GROWTH_SQL, rs -> {
            int departmentId = rs.getInt("department_id");
            names.put(departmentId, rs.getString("department_name"));
            points.computeIfAbsent(departmentId, k -> new ArrayList<>()).add(new SalaryGrowthPoint(
                    rs.getInt("year"), rs.getBigDecimal("sum_salary"), rs.getBigDecimal("cumulative_salary")));
        }, year - 10, year - 1);
        return groupSeries(names, points);
    }

    /** Series in the legacy execution order; a department that does not exist yields no series (its query returns no rows). */
    // APEX: f101 P1 Salary Growth Over the Years by Department region, export/f101/readable/application/pages/p00001.yaml:158.
    static List<SalaryGrowthSeries> groupSeries(Map<Integer, String> names, Map<Integer, List<SalaryGrowthPoint>> points) {
        List<SalaryGrowthSeries> series = new ArrayList<>();
        for (Integer departmentId : SALARY_GROWTH_DEPARTMENTS) {
            if (points.containsKey(departmentId)) {
                series.add(new SalaryGrowthSeries(departmentId, names.get(departmentId), List.copyOf(points.get(departmentId))));
            }
        }
        return series;
    }

    // APEX: f101 P1 Salary Distribution by Department region, export/f101/readable/application/pages/p00001.yaml:910.
    public List<SalaryDistribution> salaryDistribution() {
        return jdbc.query(SALARY_DISTRIBUTION_SQL, (rs, i) -> new SalaryDistribution(rs.getString("department_name"),
                rs.getBigDecimal("min_salary"), rs.getBigDecimal("max_salary"),
                rs.getBigDecimal("median_salary"), rs.getBigDecimal("average_salary")));
    }

    // APEX: f101 P9 Percentage of Employees by Job Title region, export/f101/readable/application/pages/p00009.yaml:84.
    public List<JobEmployeeCount> chartEmployeesByJob() {
        return jdbc.query(CHART_EMPLOYEES_BY_JOB_SQL, (rs, i) -> new JobEmployeeCount(rs.getString("job_title"),
                rs.getLong("employee_count")));
    }

    // APEX: f101 P9 Average Salary by Job Title region, export/f101/readable/application/pages/p00009.yaml:195.
    public List<JobAverageSalary> chartAverageSalaryByJob() {
        return jdbc.query(CHART_AVERAGE_SALARY_SQL, (rs, i) -> new JobAverageSalary(rs.getString("job_title"),
                rs.getBigDecimal("average_salary")));
    }

    // APEX: f101 P9 Salary Range for Each Job region, export/f101/readable/application/pages/p00009.yaml:359.
    public List<JobSalaryRange> chartSalaryRangeByJob() {
        return jdbc.query(CHART_SALARY_RANGE_SQL, (rs, i) -> new JobSalaryRange(rs.getString("job_title"),
                rs.getBigDecimal("min_salary"), rs.getBigDecimal("max_salary")));
    }
}
