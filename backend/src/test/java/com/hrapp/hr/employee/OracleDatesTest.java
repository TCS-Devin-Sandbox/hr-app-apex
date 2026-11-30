package com.hrapp.hr.employee;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class OracleDatesTest {

    @ParameterizedTest
    @CsvSource({
            // same day of month: whole months
            "2011-01-13, 2012-01-13, 12",
            // both last day of the month: whole months
            "2016-02-29, 2016-03-31, 1",
            "2017-01-31, 2017-02-28, 1",
            // otherwise a fraction of a 31-day month
            "2017-01-01, 2017-01-17, 0.51612903225806451613"})
    void monthsBetweenFollowsOracle(LocalDate start, LocalDate end, BigDecimal expected) {
        assertThat(OracleDates.monthsBetween(end, start)).isEqualByComparingTo(expected);
    }

    @ParameterizedTest
    @CsvSource({
            "2007-09-21, 2011-10-27, 4.1",
            "2011-01-13, 2016-07-24, 5.5",
            "2017-01-01, 2017-12-31, 1.0",
            "2016-03-24, 2016-12-31, 0.8"})
    void yearsAreRoundedToOneDecimal(LocalDate start, LocalDate end, BigDecimal expected) {
        assertThat(OracleDates.years(end, start)).isEqualTo(expected);
    }
}
