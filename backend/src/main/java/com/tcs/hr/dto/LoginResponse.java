package com.tcs.hr.dto;

public record LoginResponse(String token, String tokenType, long expiresIn, UserInfo user) {
}
