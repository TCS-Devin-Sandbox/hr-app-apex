package com.tcs.hr.repository;

import com.tcs.hr.domain.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobRepository extends JpaRepository<Job, String>, JpaSpecificationExecutor<Job> {
}
