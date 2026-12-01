package com.tcs.hr.dto;

/** Entry of a list of values: the stored value (number or text) and what the user sees. */
public record LovItem(Object value, String label) {
}
