package com.tcs.hr.support;

import org.flywaydb.core.Flyway;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.containers.PostgreSQLContainer;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Singleton PostgreSQL container shared by all integration tests of a JVM. Apply the same
 * Flyway migrations as production; the larger integration dataset is test-only.
 */
public final class TestDatabase {

    private static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("hr")
            .withUsername("hr")
            .withPassword("hr_test_password");

    private static DriverManagerDataSource dataSource;

    private TestDatabase() {
    }

    private static synchronized void start() {
        if (dataSource != null) {
            return;
        }
        POSTGRES.start();
        dataSource = new DriverManagerDataSource(POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword());
        Flyway.configure().dataSource(dataSource).load().migrate();
        runScript();
    }

    public static void register(DynamicPropertyRegistry registry) {
        start();
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    /** Reset mutable tables; preserve Flyway metadata and the V2 transition seed. */
    public static synchronized void reset() {
        start();
        try (Connection connection = dataSource.getConnection(); Statement statement = connection.createStatement()) {
            List<String> tables = new ArrayList<>();
            try (ResultSet rs = statement.executeQuery(
                    "select quote_ident(tablename) from pg_tables where schemaname = 'public' "
                            + "and tablename not in ('flyway_schema_history', 'request_transitions') order by 1")) {
                while (rs.next()) {
                    tables.add(rs.getString(1));
                }
            }
            statement.execute("truncate table " + String.join(", ", tables) + " restart identity cascade");
        } catch (SQLException e) {
            throw new IllegalStateException("Could not truncate the test database", e);
        }
        runScript();
    }

    private static void runScript() {
        try (Connection connection = dataSource.getConnection()) {
            // whole file as one statement: schema.sql contains dollar-quoted blocks
            ScriptUtils.executeSqlScript(connection, new org.springframework.core.io.support.EncodedResource(
                            new ClassPathResource("test-fixtures.sql"), "UTF-8"), false, false,
                    ScriptUtils.DEFAULT_COMMENT_PREFIX, ScriptUtils.EOF_STATEMENT_SEPARATOR,
                    ScriptUtils.DEFAULT_BLOCK_COMMENT_START_DELIMITER, ScriptUtils.DEFAULT_BLOCK_COMMENT_END_DELIMITER);
        } catch (SQLException e) {
            throw new IllegalStateException("Could not load test fixtures", e);
        }
    }
}
