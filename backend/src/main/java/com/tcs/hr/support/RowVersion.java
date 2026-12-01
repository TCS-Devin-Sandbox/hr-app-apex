package com.tcs.hr.support;

import com.tcs.hr.exception.ConflictException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Lost-update protection of the APEX forms ("Row Values", DISCOVERY U6): a checksum of the row
 * values is returned with each record and must be sent back on update and delete.
 */
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
// APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
// APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
// APEX: f101 P16 Process Form, export/f101/readable/application/pages/p00016.yaml:857.
// APEX: f101 P22 Quick Edit - Save Interactive Grid Data, export/f101/readable/application/pages/p00022.yaml:839.
public final class RowVersion {

    private RowVersion() {
    }

    /** Checksum over the given column values, in the given order; null and "" differ. */
    // APEX: f101 P3 Employee Form prevent-lost-updates, export/f101/readable/application/pages/p00003.yaml:985.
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
    // APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:975.
    public static void check(String expectedFromClient, String current) {
        if (expectedFromClient == null || !expectedFromClient.equals(current)) {
            // ASSUMPTION: A27
            throw new ConflictException("Current version of data in database has changed since user initiated update process.");
        }
    }
}
