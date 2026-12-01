package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface WorkflowActivityRepository extends JpaRepository<WorkflowActivity, Long>, JpaSpecificationExecutor<WorkflowActivity> {
}
