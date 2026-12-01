package com.tcs.hr.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Table {@code workflow_variables}. Replaces APEX_WORKFLOW_VARIABLES. Unique per (workflowId, staticId). */
// APEX: f101 P19 Variables region, export/f101/readable/application/pages/p00019.yaml:686.
@Entity
@Table(name = "workflow_variables")
public class WorkflowVariable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "variable_id")
    private Long variableId;

    @Column(name = "workflow_id", nullable = false)
    private Long workflowId;

    @Column(name = "static_id", length = 50, nullable = false)
    private String staticId;

    @Column(name = "label", length = 100)
    private String label;

    @Column(name = "variable_type", length = 20, nullable = false)
    private String variableType;

    @Column(name = "data_type", length = 20)
    private String dataType;

    @Column(name = "value", length = 4000)
    private String value;

    public Long getVariableId() {
        return variableId;
    }

    public void setVariableId(Long variableId) {
        this.variableId = variableId;
    }

    public Long getWorkflowId() {
        return workflowId;
    }

    public void setWorkflowId(Long workflowId) {
        this.workflowId = workflowId;
    }

    public String getStaticId() {
        return staticId;
    }

    public void setStaticId(String staticId) {
        this.staticId = staticId;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getVariableType() {
        return variableType;
    }

    public void setVariableType(String variableType) {
        this.variableType = variableType;
    }

    public String getDataType() {
        return dataType;
    }

    public void setDataType(String dataType) {
        this.dataType = dataType;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }
}
