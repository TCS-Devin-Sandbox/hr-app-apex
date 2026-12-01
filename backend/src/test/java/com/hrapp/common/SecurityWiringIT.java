package com.hrapp.common;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.JwtProperties;
import com.hrapp.common.security.JwtService;
import com.hrapp.common.security.Role;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Security chain, role hierarchy, error format, CORS and OpenAPI, via test-only probe endpoints. */
class SecurityWiringIT extends AbstractIntegrationTest {

    @Test
    void apiWithoutTokenIs401Json() throws Exception {
        mockMvc.perform(get("/api/_probe/any"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Authentication required"))
                .andExpect(jsonPath("$.path").value("/api/_probe/any"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(0)));
    }

    @Test
    void unknownApiPathWithoutTokenIs401() throws Exception {
        mockMvc.perform(get("/api/does-not-exist")).andExpect(status().isUnauthorized());
    }

    @Test
    void garbageTokenIs401() throws Exception {
        mockMvc.perform(get("/api/_probe/any").with(bearer("not-a-jwt"))).andExpect(status().isUnauthorized());
    }

    @Test
    void tokenSignedWithAnotherKeyIs401() throws Exception {
        JwtService other = new JwtService(new JwtProperties("another-secret-another-secret-another-secret", 60, "hr-backend"));
        String forged = other.issue(new AuthenticatedUser(1L, "HR_ADMIN", Role.ADMIN));
        mockMvc.perform(get("/api/_probe/admin").with(bearer(forged))).andExpect(status().isUnauthorized());
    }

    @Test
    void basicAuthIsNotAccepted() throws Exception {
        mockMvc.perform(get("/api/_probe/any").header(HttpHeaders.AUTHORIZATION, "Basic SFJfQURNSU46YWRtaW4xMjM="))
                .andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @CsvSource({
            "EMPLOYEE, any, 200", "EMPLOYEE, manager, 403", "EMPLOYEE, admin, 403",
            "MANAGER, any, 200", "MANAGER, manager, 200", "MANAGER, admin, 403",
            "ADMIN, any, 200", "ADMIN, manager, 200", "ADMIN, admin, 200"})
    void roleHierarchyIsEnforcedByMethodSecurity(Role role, String endpoint, int expected) throws Exception {
        mockMvc.perform(get("/api/_probe/" + endpoint).with(as(role))).andExpect(status().is(expected));
    }

    @Test
    void forbiddenIs403Json() throws Exception {
        mockMvc.perform(get("/api/_probe/admin").with(asManager()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.message").value("Access denied"));
    }

    @Test
    void principalIsTheUpperCaseUserName() throws Exception {
        mockMvc.perform(get("/api/_probe/any").with(asUser("hr_dev")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user").value("HR_DEV"));
    }

    @Test
    void validationErrorFormat() throws Exception {
        mockMvc.perform(post("/api/_probe/validate").with(asEmployee())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"too long\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.fieldErrors", hasSize(1)))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("name"))
                .andExpect(jsonPath("$.fieldErrors[0].message").isNotEmpty());
    }

    @Test
    void malformedJsonIs400() throws Exception {
        mockMvc.perform(post("/api/_probe/validate").with(asEmployee())
                        .contentType(MediaType.APPLICATION_JSON).content("{nope"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }

    @Test
    void notFoundConflictAndUnexpectedErrors() throws Exception {
        mockMvc.perform(get("/api/_probe/not-found").with(asEmployee()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Employee 999 not found"));
        mockMvc.perform(get("/api/_probe/conflict").with(asEmployee()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Request is not Draft"));
        mockMvc.perform(get("/api/_probe/boom").with(asEmployee()))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Unexpected error"))
                .andExpect(content().string(not(containsString("secret internal detail"))));
    }

    @Test
    void unknownPathAndWrongMethodUseTheErrorFormat() throws Exception {
        mockMvc.perform(get("/api/does-not-exist").with(asEmployee()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
        mockMvc.perform(post("/api/_probe/any").with(asEmployee()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));
    }

    @Test
    void pageQueryBindsAndValidates() throws Exception {
        mockMvc.perform(get("/api/_probe/page?page=2&size=5&sort=name,desc").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(2))
                .andExpect(jsonPath("$.size").value(5))
                .andExpect(jsonPath("$.sort").value("name: DESC"));
        mockMvc.perform(get("/api/_probe/page?sort=salary").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("sort"));
        mockMvc.perform(get("/api/_probe/page?size=0").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("size"));
        mockMvc.perform(get("/api/_probe/page?page=abc").with(asEmployee()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void corsPreflightFromTheFrontendDevServer() throws Exception {
        mockMvc.perform(options("/api/employees")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
        mockMvc.perform(options("/api/employees")
                        .header(HttpHeaders.ORIGIN, "http://evil.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isForbidden());
    }

    @Test
    void openApiDocumentIsPublicAndDescribesLoginAndBearerAuth() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/auth/login'].post").exists())
                .andExpect(jsonPath("$.paths['/api/auth/me'].get").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"));
    }
}
