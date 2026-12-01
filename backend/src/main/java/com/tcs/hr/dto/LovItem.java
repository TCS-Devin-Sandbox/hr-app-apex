package com.tcs.hr.dto;

/** Entry of a list of values: the stored value (number or text) and what the user sees. */
// APEX: f101 MANAGERS shared LOV, export/f101/readable/application/shared_components/lovs.yaml:2.
public record LovItem(Object value, String label) {
}
