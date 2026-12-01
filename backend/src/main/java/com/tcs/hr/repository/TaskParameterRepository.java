package com.tcs.hr.repository;

import com.tcs.hr.domain.TaskParameter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P7 Details region, export/f101/readable/application/pages/p00007.yaml:441.
public interface TaskParameterRepository extends JpaRepository<TaskParameter, TaskParameter.Key>, JpaSpecificationExecutor<TaskParameter> {
}
