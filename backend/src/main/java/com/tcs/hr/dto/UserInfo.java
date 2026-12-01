package com.tcs.hr.dto;

import com.tcs.hr.security.AuthenticatedUser;
import com.tcs.hr.security.Role;

import java.util.Arrays;
import java.util.List;

/**
 * @param role  the single role stored for the user
 * @param roles the role and every role it includes (ADMIN: ADMIN, MANAGER, EMPLOYEE)
 */
// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
public record UserInfo(Long userId, String username, Role role, List<Role> roles) {

    public static UserInfo of(AuthenticatedUser user) {
        List<Role> effective = Arrays.stream(Role.values()).filter(r -> user.role().includes(r)).toList();
        return new UserInfo(user.userId(), user.username(), user.role(), effective);
    }
}
