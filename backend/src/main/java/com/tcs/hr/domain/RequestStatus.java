package com.tcs.hr.domain;

import java.util.Arrays;
import java.util.Optional;

/**
 * Values of {@code requests.status} (DISCOVERY 4.2 / 12.2). The database column is a free
 * varchar without a check (D3), so the entity keeps a String and this enum converts.
 */
// APEX: f101 P16 P16_STATUS, export/f101/readable/application/pages/p00016.yaml:439.
// APEX: f101 Request Workflow v1.3, export/f101/readable/application/shared_components/workflows.yaml:450.
public enum RequestStatus {
    DRAFT("Draft"),
    SUBMITTED("Submitted"),
    UNDER_REVIEW("Under Review"),
    APPROVED("Approved"),
    REJECTED("Rejected");

    private final String dbValue;

    RequestStatus(String dbValue) {
        this.dbValue = dbValue;
    }

    /** Exact string stored in the database and returned by the API. */
    public String dbValue() {
        return dbValue;
    }

    public static Optional<RequestStatus> fromDbValue(String value) {
        return Arrays.stream(values()).filter(s -> s.dbValue.equals(value)).findFirst();
    }
}
