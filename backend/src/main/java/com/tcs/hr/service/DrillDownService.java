package com.tcs.hr.service;

import com.tcs.hr.domain.Employee;
import com.tcs.hr.dto.DrillDownEmployee;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Employee Drill Down (page 10), opened from the department donut and the job pie of page 1. */
// APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
@Service
@Transactional(readOnly = true)
public class DrillDownService {

    static final SortSpec SORT = SortSpec.of("employeeId", "firstName", "lastName", "departmentId", "jobId", "email", "hireDate")
            .map("departmentName", "department.departmentName")
            .map("jobTitle", "job.jobTitle")
            .defaultSort("employeeId");

    private final EmployeeRepository employeeRepository;

    public DrillDownService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // APEX: f101 P10 Employee Drill Down report, export/f101/readable/application/pages/p00010.yaml:44.
    public PageResponse<DrillDownEmployee> find(PageQuery query, Integer departmentId, String jobId) {
        // Legacy: DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID) AND JOB_ID = NVL(:P10_JOB_ID, JOB_ID).
        // The first term is never true for a NULL department, so those employees are excluded
        // even when drilling by job (quirk 9). JOB_ID is NOT NULL.
        Specification<Employee> spec = Specs.<Employee>all()
                .and((root, q, cb) -> cb.isNotNull(root.get("departmentId")))
                .and(Specs.eq("departmentId", departmentId))
                .and(Specs.eq("jobId", jobId == null || jobId.isEmpty() ? null : jobId))
                .and(Specs.contains(query.searchText(), "firstName", "lastName", "department.departmentName",
                        "job.jobTitle", "email", "hireDate"));
        return PageResponse.of(employeeRepository.findAll(spec, query.toPageable(SORT)), DrillDownEmployee::from);
    }
}
