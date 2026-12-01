package com.tcs.hr.repository;

import com.tcs.hr.domain.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P8 Job Titles grid, export/f101/readable/application/pages/p00008.yaml:621.
public interface JobRepository extends JpaRepository<Job, String>, JpaSpecificationExecutor<Job> {
}
