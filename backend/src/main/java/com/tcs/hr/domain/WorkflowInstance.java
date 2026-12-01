package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/** Table {@code workflow_instances}. Replaces apex_workflow.get_workflows (T4). requestId has no foreign key (W10). */
// APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
// APEX: f101 P19 Subject region, export/f101/readable/application/pages/p00019.yaml:43.
// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
@Entity
@Table(name = "workflow_instances")
public class WorkflowInstance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "workflow_id")
    private Long workflowId;

    @Column(name = "workflow_def_name", length = 100, nullable = false)
    private String workflowDefName = "Request Workflow";

    @Column(name = "workflow_version", length = 20, nullable = false)
    private String workflowVersion = "1.3";

    @Column(name = "title", length = 400)
    private String title;

    @Column(name = "initiator", length = 100)
    private String initiator;

    @Column(name = "state", length = 20, nullable = false)
    private String state = "ACTIVE";

    @Column(name = "request_id")
    private Long requestId;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "created_on", nullable = false, updatable = false)
    private LocalDateTime createdOn;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "last_updated_on", nullable = false)
    private LocalDateTime lastUpdatedOn;

    public Long getWorkflowId() {
        return workflowId;
    }

    public void setWorkflowId(Long workflowId) {
        this.workflowId = workflowId;
    }

    public String getWorkflowDefName() {
        return workflowDefName;
    }

    public void setWorkflowDefName(String workflowDefName) {
        this.workflowDefName = workflowDefName;
    }

    public String getWorkflowVersion() {
        return workflowVersion;
    }

    public void setWorkflowVersion(String workflowVersion) {
        this.workflowVersion = workflowVersion;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getInitiator() {
        return initiator;
    }

    public void setInitiator(String initiator) {
        this.initiator = initiator;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public LocalDateTime getCreatedOn() {
        return createdOn;
    }

    public LocalDateTime getLastUpdatedOn() {
        return lastUpdatedOn;
    }
}
