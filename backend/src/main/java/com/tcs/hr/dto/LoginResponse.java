package com.tcs.hr.dto;

// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
public record LoginResponse(String token, String tokenType, long expiresIn, UserInfo user) {
}
