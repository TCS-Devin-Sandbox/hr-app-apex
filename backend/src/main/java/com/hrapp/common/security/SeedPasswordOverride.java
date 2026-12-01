package com.hrapp.common.security;

import com.hrapp.domain.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

/**
 * Optional start-up override of seeded passwords from the environment (DISCOVERY S7, ddl P1-12):
 * {@code hr.security.seed-passwords.<USERNAME>=<password>}. Unknown user names are ignored.
 */
@Component
@EnableConfigurationProperties(SeedPasswordOverride.Properties.class)
public class SeedPasswordOverride implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedPasswordOverride.class);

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
            users.findByUsername(AppUserDetailsService.normalize(username)).ifPresent(user -> {
                user.setPasswordHash(encoder.encode(password));
                log.info("Password of user {} set from configuration", user.getUsername());
            });
        });
    }
}
