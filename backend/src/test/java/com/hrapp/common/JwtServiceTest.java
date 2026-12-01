package com.hrapp.common;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.JwtProperties;
import com.hrapp.common.security.JwtService;
import com.hrapp.common.security.Role;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-unit-test-secret-1234";
    private final JwtService service = new JwtService(new JwtProperties(SECRET, 30, "hr-backend"), java.time.Clock.systemUTC());

    @Test
    void roundTrip() {
        String token = service.issue(new AuthenticatedUser(7L, "ALICE", Role.MANAGER));
        assertThat(service.parse(token)).contains(new AuthenticatedUser(7L, "ALICE", Role.MANAGER));
        assertThat(service.expiration().toMinutes()).isEqualTo(30);
    }

    @Test
    void rejectsGarbageTamperedAndForeignTokens() {
        String token = service.issue(new AuthenticatedUser(7L, "ALICE", Role.MANAGER));
        assertThat(service.parse("")).isEmpty();
        assertThat(service.parse("a.b.c")).isEmpty();
        assertThat(service.parse(token.substring(0, token.length() - 2) + "xx")).isEmpty();
        JwtService otherKey = new JwtService(new JwtProperties(SECRET + "-other", 30, "hr-backend"), java.time.Clock.systemUTC());
        assertThat(service.parse(otherKey.issue(new AuthenticatedUser(1L, "X", Role.ADMIN)))).isEmpty();
        JwtService otherIssuer = new JwtService(new JwtProperties(SECRET, 30, "someone-else"), java.time.Clock.systemUTC());
        assertThat(service.parse(otherIssuer.issue(new AuthenticatedUser(1L, "X", Role.ADMIN)))).isEmpty();
    }

    @Test
    void rejectsExpiredTokenUnknownRoleAndUnsignedToken() {
        var key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        String expired = Jwts.builder().issuer("hr-backend").subject("ALICE").claim("role", "MANAGER")
                .expiration(Date.from(Instant.now().minusSeconds(60))).signWith(key).compact();
        String unknownRole = Jwts.builder().issuer("hr-backend").subject("ALICE").claim("role", "ROOT")
                .expiration(Date.from(Instant.now().plusSeconds(60))).signWith(key).compact();
        String unsigned = Jwts.builder().issuer("hr-backend").subject("ALICE").claim("role", "ADMIN").compact();
        assertThat(service.parse(expired)).isEmpty();
        assertThat(service.parse(unknownRole)).isEmpty();
        assertThat(service.parse(unsigned)).isEmpty();
    }

    @Test
    void shortSecretIsRefused() {
        assertThatThrownBy(() -> new JwtService(new JwtProperties("short", 30, "hr-backend"), java.time.Clock.systemUTC()))
                .isInstanceOf(RuntimeException.class);
    }
}
