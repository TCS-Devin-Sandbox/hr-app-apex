package com.hrapp.common.util;

import com.hrapp.common.error.ConflictException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Lost-update protection of the APEX forms ("Row Values", DISCOVERY U6): a checksum of the row
 * values is returned with each record and must be sent back on update and delete.
 */
public final class RowVersion {

    private RowVersion() {
    }

    /** Checksum over the given column values, in the given order; null and "" differ. */
    public static String of(Object... values) {
        StringBuilder sb = new StringBuilder();
        for (Object value : values) {
            if (value == null) {
                sb.append("N;");
            } else {
                String s = value instanceof java.math.BigDecimal d ? d.stripTrailingZeros().toPlainString() : value.toString();
                sb.append('V').append(s.length()).append(':').append(s).append(';');
            }
        }
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(sb.toString().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Throws {@link ConflictException} (HTTP 409) when the client's checksum is missing or stale. */
    public static void check(String expectedFromClient, String current) {
        if (expectedFromClient == null || !expectedFromClient.equals(current)) {
            throw new ConflictException("Current version of data in database has changed since user initiated update process.");
        }
    }
}
