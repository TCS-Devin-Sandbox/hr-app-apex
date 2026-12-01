package com.tcs.hr.repository;

import com.tcs.hr.domain.JobDetailsView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobDetailsViewRepository extends JpaRepository<JobDetailsView, String>, JpaSpecificationExecutor<JobDetailsView> {
}
