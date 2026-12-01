package com.tcs.hr.repository;

import com.tcs.hr.domain.WorkflowAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P19 Activity Audit region, export/f101/readable/application/pages/p00019.yaml:540.
public interface WorkflowAuditRepository extends JpaRepository<WorkflowAudit, Long>, JpaSpecificationExecutor<WorkflowAudit> {
}
