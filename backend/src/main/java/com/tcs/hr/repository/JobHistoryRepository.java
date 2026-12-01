package com.tcs.hr.repository;

import com.tcs.hr.domain.JobHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobHistoryRepository extends JpaRepository<JobHistory, JobHistory.Key>, JpaSpecificationExecutor<JobHistory> {
}
