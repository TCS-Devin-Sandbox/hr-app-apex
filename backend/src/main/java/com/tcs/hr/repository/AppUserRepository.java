package com.tcs.hr.repository;

import com.tcs.hr.domain.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

// APEX: f101 Oracle APEX Accounts, export/f101/readable/application/shared_components/authentications.yaml:20.
public interface AppUserRepository extends JpaRepository<AppUser, Long>, JpaSpecificationExecutor<AppUser> {

    Optional<AppUser> findByUsername(String username);
}
