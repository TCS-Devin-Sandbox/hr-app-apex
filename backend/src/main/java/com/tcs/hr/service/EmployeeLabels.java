package com.tcs.hr.service;

import com.tcs.hr.domain.Department;
import com.tcs.hr.domain.Employee;
import com.tcs.hr.domain.Job;
import com.tcs.hr.repository.DepartmentRepository;
import com.tcs.hr.repository.EmployeeRepository;
import com.tcs.hr.repository.JobRepository;
import com.tcs.hr.support.HrText;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** Display values of the LOV columns of employee rows, loaded with one query per LOV. */
// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 MANAGERS shared LOV, export/f101/readable/application/shared_components/lovs.yaml:2.
// APEX: f101 JOBS shared LOV, export/f101/readable/application/shared_components/lovs.yaml:100.
// APEX: f101 DEPARTMENTS shared LOV, export/f101/readable/application/shared_components/lovs.yaml:120.
public final class EmployeeLabels {

    private final Map<String, String> jobs = new HashMap<>();
    private final Map<Integer, String> departments = new HashMap<>();
    private final Map<Integer, String> employees = new HashMap<>();

    private EmployeeLabels() {
    }

    // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
    public String jobTitle(String jobId) {
        return jobId == null ? null : jobs.get(jobId);
    }

    // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
    public String departmentName(Integer departmentId) {
        return departmentId == null ? null : departments.get(departmentId);
    }

    /** LOV MANAGERS: {@code first_name || ' ' || last_name}. */
    // APEX: f101 MANAGERS shared LOV, export/f101/readable/application/shared_components/lovs.yaml:2.
    public String employeeName(Integer employeeId) {
        return employeeId == null ? null : employees.get(employeeId);
    }

    @Component
    public static class Loader {

        private final JobRepository jobRepository;
        private final DepartmentRepository departmentRepository;
        private final EmployeeRepository employeeRepository;

        public Loader(JobRepository jobRepository, DepartmentRepository departmentRepository, EmployeeRepository employeeRepository) {
            this.jobRepository = jobRepository;
            this.departmentRepository = departmentRepository;
            this.employeeRepository = employeeRepository;
        }

        // APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
        public EmployeeLabels forEmployees(Collection<Employee> rows) {
            EmployeeLabels labels = forManagers(ids(rows, Employee::getManagerId));
            for (Job job : jobRepository.findAllById(ids(rows, Employee::getJobId))) {
                labels.jobs.put(job.getJobId(), job.getJobTitle());
            }
            for (Department d : departmentRepository.findAllById(ids(rows, Employee::getDepartmentId))) {
                labels.departments.put(d.getDepartmentId(), d.getDepartmentName());
            }
            return labels;
        }

        /** Names of the given employees (manager columns of other tables). */
        public EmployeeLabels forManagers(Collection<Integer> employeeIds) {
            EmployeeLabels labels = new EmployeeLabels();
            Set<Integer> ids = employeeIds.stream().filter(Objects::nonNull).collect(Collectors.toSet());
            for (Employee m : employeeRepository.findAllById(ids)) {
                labels.employees.put(m.getEmployeeId(), HrText.fullName(m.getFirstName(), m.getLastName()));
            }
            return labels;
        }

        private static <T, K> Set<K> ids(Collection<T> rows, java.util.function.Function<T, K> key) {
            return rows.stream().map(key).filter(Objects::nonNull).collect(Collectors.toSet());
        }
    }
}
