package com.hrapp.hr.employee;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

/** Oracle date arithmetic used by the page queries. */
final class OracleDates {

    private OracleDates() {
    }

    /**
     * Oracle {@code MONTHS_BETWEEN(end, start)}: whole months when both dates are the same day of
     * the month or both the last day of their month, otherwise the day difference counts as a
     * fraction of a 31-day month.
     */
    static BigDecimal monthsBetween(LocalDate end, LocalDate start) {
        long months = (end.getYear() - start.getYear()) * 12L + end.getMonthValue() - start.getMonthValue();
        boolean bothLastDay = end.getDayOfMonth() == end.lengthOfMonth() && start.getDayOfMonth() == start.lengthOfMonth();
        if (end.getDayOfMonth() == start.getDayOfMonth() || bothLastDay) {
            return BigDecimal.valueOf(months);
        }
        BigDecimal days = BigDecimal.valueOf(end.getDayOfMonth() - start.getDayOfMonth());
        return BigDecimal.valueOf(months).add(days.divide(BigDecimal.valueOf(31), 20, RoundingMode.HALF_UP));
    }

    /** {@code round(months_between(end, start) / 12, 1)} of the Job History report (page 5). */
    static BigDecimal years(LocalDate end, LocalDate start) {
        return monthsBetween(end, start).divide(BigDecimal.valueOf(12), 20, RoundingMode.HALF_UP)
                .setScale(1, RoundingMode.HALF_UP);
    }
}
