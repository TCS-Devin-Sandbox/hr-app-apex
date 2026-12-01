package com.tcs.hr.security;

import com.tcs.hr.repository.AppUserRepository;
import com.tcs.hr.domain.AppUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

/**
 * APEX: f101 Admin Role and User Role, export/f101/readable/application/shared_components/acl_roles.yaml:2.
 * APEX: f101 Request Approval participants, export/f101/readable/application/shared_components/task_definitions.yaml:97.
 */
@Component
@Profile("dev")
@EnableConfigurationProperties(SeedPasswordOverride.Properties.class)
public class SeedPasswordOverride implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedPasswordOverride.class);
    // ASSUMPTION: A2, A10. Development accounts only; production provisioning awaits owner approval.
    private static final Map<String, Role> DEMO_ROLES = Map.of("HR_ADMIN", Role.ADMIN, "ALICE", Role.MANAGER,
            "HR_DEV", Role.MANAGER, "EMPLOYEE", Role.EMPLOYEE);

    @ConfigurationProperties("hr.security")
    public record Properties(Map<String, String> seedPasswords) {
    }

    private final Properties properties;
    private final AppUserRepository users;
    private final PasswordEncoder encoder;

    public SeedPasswordOverride(Properties properties, AppUserRepository users, PasswordEncoder encoder) {
        this.properties = properties;
        this.users = users;
        this.encoder = encoder;
    }

    // APEX: f101 Request Approval participants, export/f101/readable/application/shared_components/task_definitions.yaml:97.
    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (properties.seedPasswords() == null) {
            return;
        }
        properties.seedPasswords().forEach((username, password) -> {
            if (password == null || password.isBlank()) {
                return;
            }
            String name = AppUserDetailsService.normalize(username);
            Role role = DEMO_ROLES.get(name);
            if (role == null) {
                return;
            }
            AppUser account = users.findByUsername(name).orElseGet(AppUser::new);
            account.setUsername(name);
            account.setRole(role);
            account.setPasswordHash(encoder.encode(password));
            users.save(account);
            log.info("Configured development account {}", name);
        });
    }
}
