package com.tcs.hr.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** User name is case-insensitive (S7). */
// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
public record LoginRequest(
        @NotBlank @Size(max = 100) String username,
        @NotBlank @Size(max = 200) String password) {
}
