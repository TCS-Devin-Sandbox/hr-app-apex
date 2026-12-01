package com.tcs.hr.repository;

import com.tcs.hr.domain.JobHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
public interface JobHistoryRepository extends JpaRepository<JobHistory, JobHistory.Key>, JpaSpecificationExecutor<JobHistory> {
}
