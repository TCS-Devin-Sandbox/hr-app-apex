package com.hrapp.hr.support;

/** Text normalisation of the legacy forms: Oracle stores an empty string as NULL. */
public final class HrText {

    private HrText() {
    }

    /** Form items (p03, p13, p14): no trimming, but "" is NULL in Oracle. */
    public static String emptyToNull(String value) {
        return value == null || value.isEmpty() ? null : value;
    }

    /** Interactive-grid text columns (p22): "trim both", then "" is NULL. */
    public static String trimToNull(String value) {
        return value == null ? null : emptyToNull(value.strip());
    }

    /** Oracle {@code first_name || ' ' || last_name}: a NULL part is an empty string. */
    public static String fullName(String firstName, String lastName) {
        return (firstName == null ? "" : firstName) + " " + (lastName == null ? "" : lastName);
    }
}
