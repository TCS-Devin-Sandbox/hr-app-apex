package com.hrapp.auth;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.Role;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthIT extends AbstractIntegrationTest {

    private ResultActions postLogin(Object body) throws Exception {
        return mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    @ParameterizedTest
    @CsvSource({
            "HR_ADMIN, admin123, ADMIN",
            "ALICE, manager123, MANAGER",
            "HR_DEV, manager123, MANAGER",
            "EMPLOYEE, employee123, EMPLOYEE"})
    void seedUsersLogInWithTheirRole(String username, String password, Role role) throws Exception {
        String body = postLogin(Map.of("username", username, "password", password))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").isNumber())
                .andExpect(jsonPath("$.user.username").value(username))
                .andExpect(jsonPath("$.user.role").value(role.name()))
                .andReturn().getResponse().getContentAsString();

        AuthenticatedUser parsed = jwtService.parse(objectMapper.readTree(body).get("token").asText()).orElseThrow();
        assertThat(parsed.username()).isEqualTo(username);
        assertThat(parsed.role()).isEqualTo(role);
        assertThat(parsed.userId()).isNotNull();
    }

    @Test
    void userNameIsCaseInsensitive() throws Exception {
        postLogin(Map.of("username", " hr_admin ", "password", ADMIN_PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("HR_ADMIN"));
    }

    @Test
    void wrongPasswordIs401WithErrorBody() throws Exception {
        postLogin(Map.of("username", ADMIN_USER, "password", "wrong"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid Login Credentials"))
                .andExpect(jsonPath("$.path").value("/api/auth/login"))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void unknownUserIs401() throws Exception {
        postLogin(Map.of("username", "NOBODY", "password", "x")).andExpect(status().isUnauthorized());
    }

    @Test
    void disabledUserIs401() throws Exception {
        jdbc.update("update app_users set enabled = false where username = ?", EMPLOYEE_USER);
        postLogin(Map.of("username", EMPLOYEE_USER, "password", EMPLOYEE_PASSWORD)).andExpect(status().isUnauthorized());
    }

    @Test
    void blankCredentialsAre400WithFieldErrors() throws Exception {
        postLogin(Map.of("username", "", "password", ""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }

    @Test
    void passwordsAreStoredAsBcrypt() {
        assertThat(jdbc.queryForList("select password_hash from app_users", String.class))
                .isNotEmpty().allMatch(hash -> hash.startsWith("$2a$") || hash.startsWith("$2b$"));
    }

    @Test
    void meReturnsUserAndIncludedRoles() throws Exception {
        String token = login(MANAGER_USER, MANAGER_PASSWORD);
        mockMvc.perform(get("/api/auth/me").with(bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("ALICE"))
                .andExpect(jsonPath("$.role").value("MANAGER"))
                .andExpect(jsonPath("$.roles", contains("MANAGER", "EMPLOYEE")));
    }

    @Test
    void meWithoutTokenIs401() throws Exception {
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }
}
