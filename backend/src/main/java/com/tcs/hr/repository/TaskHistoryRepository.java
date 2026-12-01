package com.tcs.hr.repository;

import com.tcs.hr.domain.TaskHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P7 History region, export/f101/readable/application/pages/p00007.yaml:1650.
public interface TaskHistoryRepository extends JpaRepository<TaskHistory, Long>, JpaSpecificationExecutor<TaskHistory> {
}
