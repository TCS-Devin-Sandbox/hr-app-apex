package com.tcs.hr.service;

import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import com.tcs.hr.domain.Employee;
import com.tcs.hr.domain.JobDetailsView;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.repository.JobDetailsViewRepository;
import com.tcs.hr.repository.JobRepository;
import com.tcs.hr.dto.JobDtos.CurrentEmployee;
import com.tcs.hr.dto.JobDtos.JobDto;
import com.tcs.hr.dto.JobDtos.PastEmployee;
import com.tcs.hr.support.Facets;
import com.tcs.hr.support.Jdbc;
import com.tcs.hr.support.SqlPage;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Job Titles (page 8): master grid on JOB_DETAILS_VIEW with two detail grids. Read-only. */
// APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
// APEX: f101 P8 Current Employees grid, export/f101/readable/application/pages/p00008.yaml:81.
// APEX: f101 P8 Past Employees grid, export/f101/readable/application/pages/p00008.yaml:1109.
@Service
@Transactional(readOnly = true)
public class JobService {

    /** The grids have no order of their own; the API defaults to the first displayed column. */
    static final SortSpec JOB_SORT = SortSpec.of("jobTitle", "jobId", "currentEmployees", "pastEmployees", "minSalary",
            "avgSalary", "maxSalary").defaultSort("jobTitle");

    static final SortSpec CURRENT_SORT = SortSpec.of("employeeId", "firstName", "lastName", "email", "salary",
            "hireDate").defaultSort("employeeId");

    static final SortSpec PAST_SORT = SortSpec.of()
            .map("employeeId", "employee_id")
            .map("firstName", "first_name")
            .map("lastName", "last_name")
            .map("email", "email")
            .map("startDate", "start_date")
            .map("endDate", "end_date")
            .defaultSort("employeeId");

    private final JobDetailsViewRepository jobs;
    private final JobRepository jobRepository;
    private final EmployeeRepository employees;
    private final NamedParameterJdbcTemplate jdbc;

    JobService(JobDetailsViewRepository jobs, JobRepository jobRepository, EmployeeRepository employees,
            NamedParameterJdbcTemplate jdbc) {
        this.jobs = jobs;
        this.jobRepository = jobRepository;
        this.employees = employees;
        this.jdbc = jdbc;
    }

    // APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
    public PageResponse<JobDto> list(PageQuery query) {
        Specification<JobDetailsView> spec = Specs.contains(query.searchText(), "jobTitle", "jobId",
                "currentEmployees", "pastEmployees", "minSalary", "avgSalary", "maxSalary");
        return PageResponse.of(jobs.findAll(spec, query.toPageable(JOB_SORT)), JobDto::from);
    }

    // APEX: f101 P8 Current Employees grid, export/f101/readable/application/pages/p00008.yaml:81.
    public PageResponse<CurrentEmployee> currentEmployees(String jobId, PageQuery query) {
        requireJob(jobId);
        Specification<Employee> spec = Specs.<Employee>eq("jobId", jobId)
                .and(Specs.contains(query.searchText(), "employeeId", "firstName", "lastName", "email", "salary",
                        "hireDate"));
        return PageResponse.of(employees.findAll(spec, query.toPageable(CURRENT_SORT)),
                e -> new CurrentEmployee(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(),
                        e.getJobId(), e.getSalary(), e.getHireDate()));
    }

    // APEX: f101 P8 Past Employees grid, export/f101/readable/application/pages/p00008.yaml:1109.
    public PageResponse<PastEmployee> pastEmployees(String jobId, PageQuery query) {
        requireJob(jobId);
        MapSqlParameterSource params = new MapSqlParameterSource("jobId", jobId);
        String select = """
                select * from (
                SELECT e.employee_id, e.first_name, e.last_name, e.email, h.job_id, h.start_date, h.end_date
                  FROM job_history h
                  JOIN employees e ON e.employee_id = h.employee_id) p
                 where job_id = :jobId""" + Facets.search(query.searchText(), params, "employee_id", "first_name",
                "last_name", "email", "start_date", "end_date");
        return SqlPage.fetch(jdbc, select, params, query, PAST_SORT, "employee_id asc, start_date asc",
                (rs, i) -> new PastEmployee(rs.getInt("employee_id"), rs.getString("first_name"),
                        rs.getString("last_name"), rs.getString("email"), rs.getString("job_id"),
                        Jdbc.date(rs, "start_date"), Jdbc.date(rs, "end_date")));
    }

    private void requireJob(String jobId) {
        if (!jobRepository.existsById(jobId)) {
            throw NotFoundException.of("Job", jobId);
        }
    }
}
