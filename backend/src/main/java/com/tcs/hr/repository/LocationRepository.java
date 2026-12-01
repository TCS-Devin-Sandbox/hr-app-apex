package com.tcs.hr.repository;

import com.tcs.hr.domain.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
public interface LocationRepository extends JpaRepository<Location, Integer>, JpaSpecificationExecutor<Location> {
}
