package com.hrapp.domain.repository;

import com.hrapp.domain.entity.EmpHierarchyView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface EmpHierarchyViewRepository extends JpaRepository<EmpHierarchyView, Integer>, JpaSpecificationExecutor<EmpHierarchyView> {
}
