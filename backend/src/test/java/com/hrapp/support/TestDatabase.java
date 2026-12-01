package com.hrapp.support;

import org.springframework.core.io.FileSystemResource;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.containers.PostgreSQLContainer;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Singleton PostgreSQL container shared by all integration tests of a JVM. The schema comes from
 * the repository's {@code ddl/schema.sql} and {@code ddl/seed.sql} (never from a copy); the
 * directory is {@code ../ddl} relative to the module, or system property {@code hr.ddl.dir}.
 */
public final class TestDatabase {

    private static final Path DDL_DIR = Path.of(System.getProperty("hr.ddl.dir", "../ddl")).toAbsolutePath().normalize();

    private static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:16")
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
        runScript("schema.sql");
        runScript("seed.sql");
    }

    public static void register(DynamicPropertyRegistry registry) {
        start();
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    /** Empties every table of schema public (identities restart) and loads ddl/seed.sql again. */
    public static synchronized void reset() {
        start();
        try (Connection connection = dataSource.getConnection(); Statement statement = connection.createStatement()) {
            List<String> tables = new ArrayList<>();
            try (ResultSet rs = statement.executeQuery(
                    "select quote_ident(tablename) from pg_tables where schemaname = 'public' order by 1")) {
                while (rs.next()) {
                    tables.add(rs.getString(1));
                }
            }
            statement.execute("truncate table " + String.join(", ", tables) + " restart identity cascade");
        } catch (SQLException e) {
            throw new IllegalStateException("Could not truncate the test database", e);
        }
        runScript("seed.sql");
    }

    /** Runs a file of the ddl directory, e.g. {@code purge_tasks.sql}. */
    public static void runScript(String fileName) {
        Path file = DDL_DIR.resolve(fileName);
        if (!Files.isRegularFile(file)) {
            throw new IllegalStateException("DDL file not found: " + file + " (set -Dhr.ddl.dir=...)");
        }
        try (Connection connection = dataSource.getConnection()) {
            // whole file as one statement: schema.sql contains dollar-quoted blocks
            ScriptUtils.executeSqlScript(connection, new org.springframework.core.io.support.EncodedResource(
                            new FileSystemResource(file), "UTF-8"), false, false,
                    ScriptUtils.DEFAULT_COMMENT_PREFIX, ScriptUtils.EOF_STATEMENT_SEPARATOR,
                    ScriptUtils.DEFAULT_BLOCK_COMMENT_START_DELIMITER, ScriptUtils.DEFAULT_BLOCK_COMMENT_END_DELIMITER);
        } catch (SQLException e) {
            throw new IllegalStateException("Could not run " + file, e);
        }
    }
}
