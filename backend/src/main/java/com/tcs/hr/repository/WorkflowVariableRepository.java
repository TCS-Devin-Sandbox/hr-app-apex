package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowVariable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface WorkflowVariableRepository extends JpaRepository<WorkflowVariable, Long>, JpaSpecificationExecutor<WorkflowVariable> {
}
