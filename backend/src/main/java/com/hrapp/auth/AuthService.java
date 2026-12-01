package com.hrapp.auth;

import com.hrapp.common.error.ApiException;
import com.hrapp.common.security.AppUserDetailsService;
import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.JwtService;
import com.hrapp.domain.entity.AppUser;
import com.hrapp.domain.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    /** Message of the APEX login page for a failed login. */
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
