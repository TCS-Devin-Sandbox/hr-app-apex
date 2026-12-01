package com.tcs.hr.repository;

import com.tcs.hr.domain.RequestStatusTransition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
public interface RequestStatusTransitionRepository extends JpaRepository<RequestStatusTransition, Long>, JpaSpecificationExecutor<RequestStatusTransition> {
}
