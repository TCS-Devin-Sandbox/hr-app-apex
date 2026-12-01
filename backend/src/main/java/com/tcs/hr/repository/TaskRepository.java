package com.tcs.hr.repository;

import com.tcs.hr.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P7 Subject region, export/f101/readable/application/pages/p00007.yaml:43.
public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {
}
