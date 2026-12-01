package com.tcs.hr.repository;

import com.tcs.hr.domain.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// APEX: f101 COUNTRIES shared LOV, export/f101/readable/application/shared_components/lovs.yaml:55.
public interface CountryRepository extends JpaRepository<Country, String>, JpaSpecificationExecutor<Country> {
}
