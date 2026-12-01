package com.tcs.hr.dto;

import java.time.LocalDate;

/**
 * Event of the Calendar page (page 17). {@code display} is the employee name, {@code days} the
 * inclusive day count, {@code cssClass} {@code apex-cal-green} for Approved and {@code apex-cal-gray} otherwise.
 */
// APEX: f101 P17 Calendar region, export/f101/readable/application/pages/p00017.yaml:84.
public record CalendarEvent(Long requestId, Integer employeeId, LocalDate startDate, LocalDate endDate, String reason,
                            String status, String display, int days, String cssClass) {
}
