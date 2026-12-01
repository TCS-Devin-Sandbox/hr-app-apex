package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.Generated;
import org.hibernate.annotations.SourceType;
import org.hibernate.generator.EventType;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Table {@code requests}. Leave request. status holds the exact strings of {@link com.tcs.hr.domain.RequestStatus}; no check on dates, reason or status (D3). created / updated are maintained by the database (D4). */
// APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
// APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
// APEX: f101 P17 Calendar region, export/f101/readable/application/pages/p00017.yaml:84.
@Entity
@Table(name = "requests")
public class Request {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "request_id")
    private Long requestId;

    @Column(name = "employee_id", nullable = false)
    private Integer employeeId;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "reason", nullable = false)
    private String reason;

    @Column(name = "status", length = 20, nullable = false)
    private String status = "Draft";

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "created", nullable = false, updatable = false)
    private LocalDateTime created;

    @Generated(event = {EventType.INSERT, EventType.UPDATE})
    @Column(name = "updated", insertable = false, updatable = false)
    private LocalDateTime updated;

    /** Read-only association for joins, sorting and filtering; write through {@code employee_id} field. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", insertable = false, updatable = false)
    private Employee employee;

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public Integer getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Integer employeeId) {
        this.employeeId = employeeId;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreated() {
        return created;
    }

    public LocalDateTime getUpdated() {
        return updated;
    }

    public Employee getEmployee() {
        return employee;
    }
}
