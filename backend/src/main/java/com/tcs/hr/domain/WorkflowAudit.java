package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;

import java.time.LocalDateTime;

/** Table {@code workflow_audit}. Replaces APEX_WORKFLOW_AUDIT. activityId is nullable and has no foreign key. */
// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
// APEX: f101 P19 History region, export/f101/readable/application/pages/p00019.yaml:999.
@Entity
@Table(name = "workflow_audit")
public class WorkflowAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "audit_id")
    private Long auditId;

    @Column(name = "workflow_id", nullable = false)
    private Long workflowId;

    @Column(name = "activity_id")
    private Long activityId;

    @Column(name = "action", length = 50, nullable = false)
    private String action;

    @Column(name = "display_msg", length = 4000)
    private String displayMsg;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "created_on", nullable = false, updatable = false)
    private LocalDateTime createdOn;

    public Long getAuditId() {
        return auditId;
    }

    public void setAuditId(Long auditId) {
        this.auditId = auditId;
    }

    public Long getWorkflowId() {
        return workflowId;
    }

    public void setWorkflowId(Long workflowId) {
        this.workflowId = workflowId;
    }

    public Long getActivityId() {
        return activityId;
    }

    public void setActivityId(Long activityId) {
        this.activityId = activityId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getDisplayMsg() {
        return displayMsg;
    }

    public void setDisplayMsg(String displayMsg) {
        this.displayMsg = displayMsg;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getCreatedOn() {
        return createdOn;
    }
}
