package com.tcs.hr.repository;

import com.tcs.hr.domain.EmpHierarchyView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface EmpHierarchyViewRepository extends JpaRepository<EmpHierarchyView, Integer>, JpaSpecificationExecutor<EmpHierarchyView> {
}
