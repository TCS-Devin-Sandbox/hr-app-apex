package com.hrapp.domain.repository;

import com.hrapp.domain.entity.WorkflowAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface WorkflowAuditRepository extends JpaRepository<WorkflowAudit, Long>, JpaSpecificationExecutor<WorkflowAudit> {
}
