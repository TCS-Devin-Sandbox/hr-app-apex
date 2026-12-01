package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowInstance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P18 My Workflows - Report, export/f101/readable/application/pages/p00018.yaml:586.
public interface WorkflowInstanceRepository extends JpaRepository<WorkflowInstance, Long>, JpaSpecificationExecutor<WorkflowInstance> {
}
