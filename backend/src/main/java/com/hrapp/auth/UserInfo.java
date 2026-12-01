package com.hrapp.auth;

import com.hrapp.common.security.AuthenticatedUser;
import com.hrapp.common.security.Role;

import java.util.Arrays;
import java.util.List;

/**
 * @param role  the single role stored for the user
 * @param roles the role and every role it includes (ADMIN: ADMIN, MANAGER, EMPLOYEE)
 */
public record UserInfo(Long userId, String username, Role role, List<Role> roles) {

    public static UserInfo of(AuthenticatedUser user) {
        List<Role> effective = Arrays.stream(Role.values()).filter(r -> user.role().includes(r)).toList();
        return new UserInfo(user.userId(), user.username(), user.role(), effective);
    }
}
