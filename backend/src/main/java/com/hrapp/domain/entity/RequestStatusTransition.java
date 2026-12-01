package com.hrapp.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Table {@code request_status_transitions}. Reference data: allowed moves of requests.status (DISCOVERY 4.2, ddl P1-1). fromStatus null = new request. */
@Entity
@Table(name = "request_status_transitions")
public class RequestStatusTransition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transition_id")
    private Long transitionId;

    @Column(name = "from_status", length = 20)
    private String fromStatus;

    @Column(name = "to_status", length = 20, nullable = false)
    private String toStatus;

    @Column(name = "trigger_type", length = 20, nullable = false)
    private String triggerType;

    @Column(name = "activity_static_id", length = 50)
    private String activityStaticId;

    @Column(name = "condition_text", length = 400)
    private String conditionText;

    public Long getTransitionId() {
        return transitionId;
    }

    public void setTransitionId(Long transitionId) {
        this.transitionId = transitionId;
    }

    public String getFromStatus() {
        return fromStatus;
    }

    public void setFromStatus(String fromStatus) {
        this.fromStatus = fromStatus;
    }

    public String getToStatus() {
        return toStatus;
    }

    public void setToStatus(String toStatus) {
        this.toStatus = toStatus;
    }

    public String getTriggerType() {
        return triggerType;
    }

    public void setTriggerType(String triggerType) {
        this.triggerType = triggerType;
    }

    public String getActivityStaticId() {
        return activityStaticId;
    }

    public void setActivityStaticId(String activityStaticId) {
        this.activityStaticId = activityStaticId;
    }

    public String getConditionText() {
        return conditionText;
    }

    public void setConditionText(String conditionText) {
        this.conditionText = conditionText;
    }
}
