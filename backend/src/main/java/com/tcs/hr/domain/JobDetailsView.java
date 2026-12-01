package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.math.BigDecimal;

/** Table {@code job_details_view}. Read-only view (D7). */
// APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
@Entity
@Table(name = "job_details_view")
@Immutable
public class JobDetailsView {

    @Id
    @Column(name = "job_id")
    private String jobId;

    @Column(name = "job_title")
    private String jobTitle;

    @Column(name = "current_employees")
    private Long currentEmployees;

    @Column(name = "past_employees")
    private Long pastEmployees;

    @Column(name = "min_salary")
    private BigDecimal minSalary;

    @Column(name = "avg_salary")
    private BigDecimal avgSalary;

    @Column(name = "max_salary")
    private BigDecimal maxSalary;

    public String getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public Long getCurrentEmployees() {
        return currentEmployees;
    }

    public Long getPastEmployees() {
        return pastEmployees;
    }

    public BigDecimal getMinSalary() {
        return minSalary;
    }

    public BigDecimal getAvgSalary() {
        return avgSalary;
    }

    public BigDecimal getMaxSalary() {
        return maxSalary;
    }
}
