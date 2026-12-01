package com.hrapp.common.util;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * APEX: f101 SYSDATE in Home charts, export/f101/readable/application/pages/p00001.yaml:270,845.
 */
@Component
public class DbClock {

    private final Clock clock;

    public DbClock(Clock clock) {
        this.clock = clock;
    }

    public LocalDateTime now() {
        return LocalDateTime.now(clock);
    }

    public LocalDate today() {
        return LocalDate.now(clock);
    }
}
