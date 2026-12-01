package com.hrapp.domain.repository;

import com.hrapp.domain.entity.RequestStatusTransition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface RequestStatusTransitionRepository extends JpaRepository<RequestStatusTransition, Long>, JpaSpecificationExecutor<RequestStatusTransition> {
}
