package com.hrapp.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

/** Table {@code emp_hierarchy_view}. Read-only view (D6). */
@Entity
@Table(name = "emp_hierarchy_view")
@Immutable
public class EmpHierarchyView {

    @Id
    @Column(name = "employee_id")
    private Integer employeeId;

    @Column(name = "employee_name")
    private String employeeName;

    @Column(name = "manager_id")
    private Integer managerId;

    @Column(name = "job_title")
    private String jobTitle;

    public Integer getEmployeeId() {
        return employeeId;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public Integer getManagerId() {
        return managerId;
    }

    public String getJobTitle() {
        return jobTitle;
    }
}
