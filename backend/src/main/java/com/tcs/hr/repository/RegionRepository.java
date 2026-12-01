package com.tcs.hr.repository;

import com.tcs.hr.domain.Region;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P6 Region facet, export/f101/readable/application/pages/p00006.yaml:257.
public interface RegionRepository extends JpaRepository<Region, Integer>, JpaSpecificationExecutor<Region> {
}
