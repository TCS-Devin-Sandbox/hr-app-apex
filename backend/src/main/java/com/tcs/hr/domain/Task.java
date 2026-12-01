package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SourceType;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/** Table {@code tasks}. Replaces APEX_TASKS / apex_approval.get_tasks. requestId has no foreign key. */
// APEX: f101 P7 Subject region, export/f101/readable/application/pages/p00007.yaml:43.
// APEX: f101 P21 My Tasks - Report, export/f101/readable/application/pages/p00021.yaml:923.
// APEX: f101 Request Approval task definition, export/f101/readable/application/shared_components/task_definitions.yaml:2.
@Entity
@Table(name = "tasks")
public class Task {

    @ElementCollection
    @CollectionTable(name = "task_potential_owner_overrides", joinColumns = @JoinColumn(name = "task_id"))
    @MapKeyColumn(name = "username", length = 100)
    @Column(name = "is_eligible", nullable = false)
    @BatchSize(size = 50)
    private Map<String, Boolean> potentialOwnerOverrides = new HashMap<>();

    public Map<String, Boolean> getPotentialOwnerOverrides() {
        return potentialOwnerOverrides;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "task_id")
    private Long taskId;

    @Column(name = "workflow_id")
    private Long workflowId;

    @Column(name = "activity_id")
    private Long activityId;

    @Column(name = "task_def_name", length = 100, nullable = false)
    private String taskDefName = "Request Approval";

    @Column(name = "task_type", length = 20, nullable = false)
    private String taskType = "APPROVAL";

    @Column(name = "subject", length = 400)
    private String subject;

    @Column(name = "request_id")
    private Long requestId;

    @Column(name = "initiator", length = 100)
    private String initiator;

    @Column(name = "actual_owner", length = 100)
    private String actualOwner;

    @Column(name = "priority", nullable = false)
    private int priority = 3;

    @Column(name = "due_on")
    private LocalDateTime dueOn;

    @Column(name = "state", length = 30, nullable = false)
    private String state = "UNASSIGNED";

    @Column(name = "outcome", length = 20)
    private String outcome;

    @CreationTimestamp(source = SourceType.DB)
    @Column(name = "created_on", nullable = false, updatable = false)
    private LocalDateTime createdOn;

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "last_updated_on", nullable = false)
    private LocalDateTime lastUpdatedOn;

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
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

    public String getTaskDefName() {
        return taskDefName;
    }

    public void setTaskDefName(String taskDefName) {
        this.taskDefName = taskDefName;
    }

    public String getTaskType() {
        return taskType;
    }

    public void setTaskType(String taskType) {
        this.taskType = taskType;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public String getInitiator() {
        return initiator;
    }

    public void setInitiator(String initiator) {
        this.initiator = initiator;
    }

    public String getActualOwner() {
        return actualOwner;
    }

    public void setActualOwner(String actualOwner) {
        this.actualOwner = actualOwner;
    }

    public int getPriority() {
        return priority;
    }

    public void setPriority(int priority) {
        this.priority = priority;
    }

    public LocalDateTime getDueOn() {
        return dueOn;
    }

    public void setDueOn(LocalDateTime dueOn) {
        this.dueOn = dueOn;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getOutcome() {
        return outcome;
    }

    public void setOutcome(String outcome) {
        this.outcome = outcome;
    }

    public LocalDateTime getCreatedOn() {
        return createdOn;
    }

    public LocalDateTime getLastUpdatedOn() {
        return lastUpdatedOn;
    }
}
