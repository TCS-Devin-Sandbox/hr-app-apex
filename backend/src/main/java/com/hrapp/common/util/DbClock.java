package com.hrapp.common.util;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Current time of the database session, the replacement of Oracle SYSDATE (ddl P1-10). Use it
 * for every "now" written to a timestamp column so that values agree with the column defaults.
 */
@Component
public class DbClock {

    private final JdbcTemplate jdbc;

    public DbClock(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public LocalDateTime now() {
        return jdbc.queryForObject("select localtimestamp", LocalDateTime.class);
    }

    public LocalDate today() {
        return jdbc.queryForObject("select current_date", LocalDate.class);
    }
}
