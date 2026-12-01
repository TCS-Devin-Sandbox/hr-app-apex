package com.tcs.hr.repository;

import com.tcs.hr.domain.EmpHierarchyView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
public interface EmpHierarchyViewRepository extends JpaRepository<EmpHierarchyView, Integer>, JpaSpecificationExecutor<EmpHierarchyView> {
}
