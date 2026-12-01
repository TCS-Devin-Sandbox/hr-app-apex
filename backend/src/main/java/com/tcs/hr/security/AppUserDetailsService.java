package com.tcs.hr.security;

import com.tcs.hr.domain.AppUser;
import com.tcs.hr.repository.AppUserRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/** Loads login accounts from app_users. User names are case-insensitive and stored upper case (S7). */
// APEX: f101 Oracle APEX Accounts, export/f101/readable/application/shared_components/authentications.yaml:20.
@Service
public class AppUserDetailsService implements UserDetailsService {

    private final AppUserRepository users;

    public AppUserDetailsService(AppUserRepository users) {
        this.users = users;
    }

    public static String normalize(String username) {
        return username == null ? "" : username.trim().toUpperCase(Locale.ROOT);
    }

    // APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) {
        AppUser user = users.findByUsername(normalize(username))
                // ASSUMPTION: A31
                .orElseThrow(() -> new UsernameNotFoundException("Unknown user"));
        return User.withUsername(user.getUsername())
                .password(user.getPasswordHash())
                .authorities(user.getRole().authority())
                .disabled(!user.isEnabled())
                .build();
    }
}
