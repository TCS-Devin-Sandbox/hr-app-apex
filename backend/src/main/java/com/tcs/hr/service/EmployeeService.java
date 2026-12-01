package com.tcs.hr.service;

import com.tcs.hr.domain.Employee;
import com.tcs.hr.dto.EmployeeBatchRequest;
import com.tcs.hr.dto.EmployeeBatchResponse;
import com.tcs.hr.dto.EmployeeDto;
import com.tcs.hr.dto.EmployeeFilter;
import com.tcs.hr.dto.EmployeeGridRow;
import com.tcs.hr.dto.EmployeeValues;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.exception.BadRequestException;
import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.support.RowVersion;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Employees: the reports of pages 2 and 10, the form of page 3 and the Quick Edit grid of page 22.
 * Every authenticated role may read and write (DISCOVERY 5.3).
 */
// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P3 Initialize form Employee Form, export/f101/readable/application/pages/p00003.yaml:962.
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
@Service
@Transactional
public class EmployeeService {

    static final SortSpec SORT = SortSpec.of("employeeId", "firstName", "lastName", "email", "phoneNumber", "hireDate",
                    "jobId", "salary", "commissionPct", "managerId", "departmentId")
            .map("jobTitle", "job.jobTitle")
            .map("departmentName", "department.departmentName")
            .map("managerName", "manager.firstName")
            .defaultSort("employeeId");

    private final EmployeeRepository repository;
    private final EmployeeLabels.Loader labels;
    private final JdbcTemplate jdbc;

    EmployeeService(EmployeeRepository repository, EmployeeLabels.Loader labels, JdbcTemplate jdbc) {
        this.repository = repository;
        this.labels = labels;
        this.jdbc = jdbc;
    }

    // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
    // APEX: f101 P10 Employee Drill Down report (department predicate), export/f101/readable/application/pages/p00010.yaml:44.
    // APEX: f101 P22 Quick Edit grid, export/f101/readable/application/pages/p00022.yaml:84.
    @Transactional(readOnly = true)
    public PageResponse<EmployeeDto> list(PageQuery query, EmployeeFilter f) {
        Specification<Employee> spec = Specs.<Employee>all()
                .and(Specs.in("departmentId", f.departmentId()))
                .and(Specs.in("jobId", f.jobId()))
                .and(Specs.in("managerId", f.managerId()))
                .and(Specs.like("firstName", f.firstName()))
                .and(Specs.like("lastName", f.lastName()))
                .and(Specs.like("email", f.email()))
                .and(Specs.like("phoneNumber", f.phoneNumber()))
                .and(Specs.between("hireDate", f.hireDateFrom(), f.hireDateTo()))
                .and(Specs.between("salary", f.salaryMin(), f.salaryMax()))
                // row search of the report: every column, LOV columns by their display value
                .and(Specs.contains(query.searchText(), "employeeId", "firstName", "lastName", "email", "phoneNumber",
                        "hireDate", "salary", "commissionPct", "job.jobTitle", "department.departmentName",
                        "manager.firstName", "manager.lastName"));
        if (Boolean.TRUE.equals(f.drillDown())) {
            // DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID) is never true for a NULL department
            spec = spec.and((root, q, cb) -> cb.isNotNull(root.get("departmentId")));
        }
        Page<Employee> page = repository.findAll(spec, query.toPageable(SORT));
        EmployeeLabels l = labels.forEmployees(page.getContent());
        return PageResponse.of(page, e -> EmployeeDto.of(e, l));
    }

    // APEX: f101 P3 Initialize form Employee Form, export/f101/readable/application/pages/p00003.yaml:962.
    @Transactional(readOnly = true)
    public EmployeeDto get(Integer id) {
        return dto(find(id));
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    public EmployeeDto create(EmployeeValues values) {
        Employee e = new Employee();
        apply(e, values);
        return dto(repository.saveAndFlush(e));
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    // APEX: f101 P22 Quick Edit grid DML, export/f101/readable/application/pages/p00022.yaml:839.
    public EmployeeDto update(Integer id, EmployeeValues values) {
        Employee e = find(id);
        RowVersion.check(values.rowVersion(), EmployeeDto.rowVersion(e));
        apply(e, values);
        return dto(repository.saveAndFlush(e));
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    public void delete(Integer id, String rowVersion) {
        Employee e = find(id);
        RowVersion.check(rowVersion, EmployeeDto.rowVersion(e));
        repository.delete(e);
        repository.flush();
    }

    /**
     * Save of the Quick Edit grid in one transaction (any error rolls back the whole save, as the
     * APEX page submission). Assumption: modified rows first, then deleted, then created rows.
     */
    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    public EmployeeBatchResponse batch(EmployeeBatchRequest request) {
        List<Integer> updatedIds = new ArrayList<>();
        for (int i = 0; i < request.updated().size(); i++) {
            EmployeeGridRow row = request.updated().get(i);
            if (row.employeeId() == null) {
                // ASSUMPTION: A29
                throw BadRequestException.field("updated[" + i + "].employeeId", "must not be null");
            }
            updatedIds.add(update(row.employeeId(), row).employeeId());
        }
        List<Integer> deleted = new ArrayList<>();
        for (EmployeeBatchRequest.DeletedRow row : request.deleted()) {
            delete(row.employeeId(), row.rowVersion());
            deleted.add(row.employeeId());
        }
        List<Integer> createdIds = new ArrayList<>();
        for (EmployeeGridRow row : request.created()) {
            createdIds.add(row.employeeId() == null ? create(row).employeeId() : insertWithId(row));
        }
        // read back at the end so that display values reflect the whole save
        return new EmployeeBatchResponse(readBack(createdIds), readBack(updatedIds), deleted);
    }

    /** D5 / P1-2: an explicit id bypasses the identity; the sequence is not advanced. */
    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    private Integer insertWithId(EmployeeGridRow r) {
        jdbc.update("""
                INSERT INTO employees (employee_id, first_name, last_name, email, phone_number, hire_date, job_id,
                                       salary, commission_pct, manager_id, department_id)
                OVERRIDING SYSTEM VALUE VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                r.employeeId(), r.firstName(), r.lastName(), r.email(), r.phoneNumber(), r.hireDate(), r.jobId(),
                r.salary(), r.commissionPct(), r.managerId(), r.departmentId());
        return r.employeeId();
    }

    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    private List<EmployeeDto> readBack(List<Integer> ids) {
        List<Employee> rows = ids.stream().map(this::find).toList();
        EmployeeLabels l = labels.forEmployees(rows);
        return rows.stream().map(e -> EmployeeDto.of(e, l)).toList();
    }

    private Employee find(Integer id) {
        return repository.findById(id).orElseThrow(() -> NotFoundException.of("Employee", id));
    }

    private EmployeeDto dto(Employee e) {
        return EmployeeDto.of(e, labels.forEmployees(List.of(e)));
    }

    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    // APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
    private static void apply(Employee e, EmployeeValues v) {
        e.setFirstName(v.firstName());
        e.setLastName(v.lastName());
        e.setEmail(v.email());
        e.setPhoneNumber(v.phoneNumber());
        e.setHireDate(v.hireDate());
        e.setJobId(v.jobId());
        e.setSalary(v.salary());
        e.setCommissionPct(v.commissionPct());
        e.setManagerId(v.managerId());
        e.setDepartmentId(v.departmentId());
    }
}
