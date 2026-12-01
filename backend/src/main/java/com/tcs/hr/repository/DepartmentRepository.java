package com.tcs.hr.repository;

import com.tcs.hr.domain.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P6 Search Results cards, export/f101/readable/application/pages/p00006.yaml:84.
public interface DepartmentRepository extends JpaRepository<Department, Integer>, JpaSpecificationExecutor<Department> {
}
