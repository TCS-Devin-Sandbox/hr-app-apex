package com.hrapp.domain.repository;

import com.hrapp.domain.entity.WorkflowVariable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface WorkflowVariableRepository extends JpaRepository<WorkflowVariable, Long>, JpaSpecificationExecutor<WorkflowVariable> {
}
