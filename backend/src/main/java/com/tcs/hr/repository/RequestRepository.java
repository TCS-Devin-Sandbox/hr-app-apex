package com.tcs.hr.repository;

import com.tcs.hr.domain.Request;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
public interface RequestRepository extends JpaRepository<Request, Long>, JpaSpecificationExecutor<Request> {
}
