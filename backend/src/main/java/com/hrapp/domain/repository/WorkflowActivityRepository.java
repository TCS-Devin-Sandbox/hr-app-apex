package com.hrapp.domain.repository;

import com.hrapp.domain.entity.WorkflowActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface WorkflowActivityRepository extends JpaRepository<WorkflowActivity, Long>, JpaSpecificationExecutor<WorkflowActivity> {
}
