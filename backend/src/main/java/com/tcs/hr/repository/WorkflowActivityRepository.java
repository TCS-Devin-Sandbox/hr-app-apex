package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P19 Activities region, export/f101/readable/application/pages/p00019.yaml:209.
public interface WorkflowActivityRepository extends JpaRepository<WorkflowActivity, Long>, JpaSpecificationExecutor<WorkflowActivity> {
}
