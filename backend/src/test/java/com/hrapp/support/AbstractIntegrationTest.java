package com.hrapp.support;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.JwtService;
import com.hrapp.common.security.Role;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/**
 * Base class of every integration test (class name must end in {@code IT}).
 *
 * <ul>
 * <li>One PostgreSQL 16 container for the whole test run ({@link TestDatabase}), created from
 * {@code ddl/schema.sql} + {@code ddl/seed.sql}; the application context is shared too, so do
 * not add {@code @MockitoBean} / {@code @TestPropertySource} / {@code @DirtiesContext} unless the
 * test really needs its own context.</li>
 * <li>Before each test method every table is truncated and {@code ddl/seed.sql} is loaded again,
 * so tests may write freely and never depend on each other.</li>
 * <li>Call the API with {@link #mockMvc} and authenticate with {@code .with(as(Role.MANAGER))},
 * {@code .with(asUser("ALICE"))} or a real login via {@link #login}.</li>
 * </ul>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class AbstractIntegrationTest {

    /** Seed users (ddl/README.md "Development logins"). */
    public static final String ADMIN_USER = "HR_ADMIN";
    public static final String MANAGER_USER = "ALICE";
    public static final String MANAGER_USER_2 = "HR_DEV";
    public static final String EMPLOYEE_USER = "EMPLOYEE";
    public static final String ADMIN_PASSWORD = "admin123";
    public static final String MANAGER_PASSWORD = "manager123";
    public static final String EMPLOYEE_PASSWORD = "employee123";

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected JdbcTemplate jdbc;

    @Autowired
    protected JwtService jwtService;

    @DynamicPropertySource
    static void datasource(DynamicPropertyRegistry registry) {
        TestDatabase.register(registry);
    }

    @BeforeEach
    void resetDatabase() {
        TestDatabase.reset();
    }

    /** Signed JWT of the seed user that has the given role (HR_ADMIN, ALICE or EMPLOYEE). */
    protected String tokenFor(Role role) {
        return tokenForUser(switch (role) {
            case ADMIN -> ADMIN_USER;
            case MANAGER -> MANAGER_USER;
            case EMPLOYEE -> EMPLOYEE_USER;
        });
    }

    /** Signed JWT of an existing app_users row (user name case-insensitive). */
    protected String tokenForUser(String username) {
        return jdbc.query("select user_id, username, role from app_users where username = upper(?)",
                rs -> {
                    if (!rs.next()) {
                        throw new IllegalArgumentException("No app_users row for " + username);
                    }
                    return jwtService.issue(new AuthenticatedUser(rs.getLong(1), rs.getString(2), Role.valueOf(rs.getString(3))));
                }, username);
    }

    /** {@code mockMvc.perform(get("/api/...").with(as(Role.ADMIN)))} */
    protected RequestPostProcessor as(Role role) {
        return bearer(tokenFor(role));
    }

    protected RequestPostProcessor asUser(String username) {
        return bearer(tokenForUser(username));
    }

    protected RequestPostProcessor asAdmin() {
        return as(Role.ADMIN);
    }

    protected RequestPostProcessor asManager() {
        return as(Role.MANAGER);
    }

    protected RequestPostProcessor asEmployee() {
        return as(Role.EMPLOYEE);
    }

    protected static RequestPostProcessor bearer(String token) {
        return request -> {
            request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
            return request;
        };
    }

    /** Real POST /api/auth/login; returns the token. */
    protected String login(String username, String password) throws Exception {
        String body = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(new java.util.LinkedHashMap<>(java.util.Map.of("username", username, "password", password)))))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("token").asText();
    }

    protected String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
