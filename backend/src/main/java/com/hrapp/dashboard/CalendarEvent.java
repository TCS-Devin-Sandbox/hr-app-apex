package com.hrapp.dashboard;

import java.time.LocalDate;

/**
 * Event of the Calendar page (page 17). {@code display} is the employee name, {@code days} the
 * inclusive day count, {@code cssClass} {@code apex-cal-green} for Approved and {@code apex-cal-gray} otherwise.
 */
public record CalendarEvent(Long requestId, Integer employeeId, LocalDate startDate, LocalDate endDate, String reason,
                            String status, String display, int days, String cssClass) {
}
