package com.tcs.hr.service;

import com.tcs.hr.domain.AppUser;
import com.tcs.hr.dto.LoginRequest;
import com.tcs.hr.dto.LoginResponse;
import com.tcs.hr.dto.UserInfo;
import com.tcs.hr.exception.ApiException;
import com.tcs.hr.repository.AppUserRepository;
import com.tcs.hr.security.AppUserDetailsService;
import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
@Service
public class AuthService {

    /** Message of the APEX login page for a failed login. */
    // ASSUMPTION: A30
    static final String INVALID_CREDENTIALS = "Invalid Login Credentials";

    private final AuthenticationManager authenticationManager;
    private final AppUserRepository users;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, AppUserRepository users, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.users = users;
        this.jwtService = jwtService;
    }

    /** Wrong user, wrong password and disabled account all end as the same 401. */
    // APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
    public LoginResponse login(LoginRequest request) {
        String username = AppUserDetailsService.normalize(request.username());
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, request.password()));
        } catch (AuthenticationException e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS);
        }
        AppUser user = users.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS));
        AuthenticatedUser principal = new AuthenticatedUser(user.getUserId(), user.getUsername(), user.getRole());
        return new LoginResponse(jwtService.issue(principal), "Bearer", jwtService.expiration().toSeconds(),
                UserInfo.of(principal));
    }
}
