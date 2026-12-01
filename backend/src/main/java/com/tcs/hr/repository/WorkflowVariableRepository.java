package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowVariable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P19 Variables region, export/f101/readable/application/pages/p00019.yaml:686.
public interface WorkflowVariableRepository extends JpaRepository<WorkflowVariable, Long>, JpaSpecificationExecutor<WorkflowVariable> {
}
