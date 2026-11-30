package com.hrapp.domain.repository;

import com.hrapp.domain.entity.JobHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobHistoryRepository extends JpaRepository<JobHistory, JobHistory.Key>, JpaSpecificationExecutor<JobHistory> {
}
