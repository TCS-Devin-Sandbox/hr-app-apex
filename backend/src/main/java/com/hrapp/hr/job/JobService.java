package com.hrapp.hr.job;

import com.hrapp.common.error.NotFoundException;
import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.paging.Specs;
import com.hrapp.domain.entity.Employee;
import com.hrapp.domain.entity.JobDetailsView;
import com.hrapp.domain.repository.EmployeeRepository;
import com.hrapp.domain.repository.JobDetailsViewRepository;
import com.hrapp.domain.repository.JobRepository;
import com.hrapp.hr.job.JobDtos.CurrentEmployee;
import com.hrapp.hr.job.JobDtos.JobDto;
import com.hrapp.hr.job.JobDtos.PastEmployee;
import com.hrapp.hr.support.Facets;
import com.hrapp.hr.support.Jdbc;
import com.hrapp.hr.support.SqlPage;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Job Titles (page 8): master grid on JOB_DETAILS_VIEW with two detail grids. Read-only. */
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

    public PageResponse<JobDto> list(PageQuery query) {
        Specification<JobDetailsView> spec = Specs.contains(query.searchText(), "jobTitle", "jobId",
                "currentEmployees", "pastEmployees", "minSalary", "avgSalary", "maxSalary");
        return PageResponse.of(jobs.findAll(spec, query.toPageable(JOB_SORT)), JobDto::from);
    }

    public PageResponse<CurrentEmployee> currentEmployees(String jobId, PageQuery query) {
        requireJob(jobId);
        Specification<Employee> spec = Specs.<Employee>eq("jobId", jobId)
                .and(Specs.contains(query.searchText(), "employeeId", "firstName", "lastName", "email", "salary",
                        "hireDate"));
        return PageResponse.of(employees.findAll(spec, query.toPageable(CURRENT_SORT)),
                e -> new CurrentEmployee(e.getEmployeeId(), e.getFirstName(), e.getLastName(), e.getEmail(),
                        e.getJobId(), e.getSalary(), e.getHireDate()));
    }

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
