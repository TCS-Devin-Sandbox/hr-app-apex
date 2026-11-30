package com.hrapp.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

import java.io.Serializable;

/** Table {@code task_parameters}. Replaces APEX_TASK_PARAMETERS. */
@Entity
@Table(name = "task_parameters")
@IdClass(TaskParameter.Key.class)
public class TaskParameter {

    @Id
    @Column(name = "task_id")
    private Long taskId;

    @Id
    @Column(name = "param_static_id", length = 50)
    private String paramStaticId;

    @Column(name = "param_label", length = 100)
    private String paramLabel;

    @Column(name = "param_value", length = 4000)
    private String paramValue;

    @Column(name = "is_visible", nullable = false)
    private boolean visible = true;

    @Column(name = "is_updatable", nullable = false)
    private boolean updatable = false;

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public String getParamStaticId() {
        return paramStaticId;
    }

    public void setParamStaticId(String paramStaticId) {
        this.paramStaticId = paramStaticId;
    }

    public String getParamLabel() {
        return paramLabel;
    }

    public void setParamLabel(String paramLabel) {
        this.paramLabel = paramLabel;
    }

    public String getParamValue() {
        return paramValue;
    }

    public void setParamValue(String paramValue) {
        this.paramValue = paramValue;
    }

    public boolean isVisible() {
        return visible;
    }

    public void setVisible(boolean visible) {
        this.visible = visible;
    }

    public boolean isUpdatable() {
        return updatable;
    }

    public void setUpdatable(boolean updatable) {
        this.updatable = updatable;
    }

    public record Key(Long taskId, String paramStaticId) implements Serializable {
    }
}
