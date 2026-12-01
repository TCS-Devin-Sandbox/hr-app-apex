package com.tcs.hr.repository;

import com.tcs.hr.domain.RequestStatusTransition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface RequestStatusTransitionRepository extends JpaRepository<RequestStatusTransition, Long>, JpaSpecificationExecutor<RequestStatusTransition> {
}
