package com.tcs.hr.workflow;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class WorkflowRulesTest {

    @ParameterizedTest
    @CsvSource({
            "2024-03-01, 2024-03-01, 1, false",   // one day: automatic approval
            "2024-03-01, 2024-03-02, 2, true",    // f101 v1.3 reviews from two inclusive days (f102 v1.1 would not)
            "2024-03-01, 2024-03-05, 5, true",
            "2024-03-05, 2024-03-01, -3, false",  // end before start: automatic approval (W3)
            "2024-02-28, 2024-03-01, 3, true"})   // leap year
    void moreThanOneDay(LocalDate start, LocalDate end, long days, boolean review) {
        assertThat(WorkflowRules.inclusiveDays(start, end)).isEqualTo(days);
        assertThat(WorkflowRules.moreThanOneDay(start, end)).isEqualTo(review);
    }

    @Test
    void onlyApprovedApproves() {
        assertThat(WorkflowRules.isApproved("APPROVED")).isTrue();
        assertThat(WorkflowRules.isApproved("REJECTED")).isFalse();
        assertThat(WorkflowRules.isApproved("approved")).isFalse();
        assertThat(WorkflowRules.isApproved(null)).isFalse();
    }

    @Test
    void subjectAndActivities() {
        assertThat(WorkflowRules.subject(7L, "Vacation", "Steven", "King")).isEqualTo("[7] Vacation requested by Steven King");
        assertThat(WorkflowRules.subject(7L, "Vacation", null, "King")).isEqualTo("[7] Vacation requested by  King");
        assertThat(WorkflowRules.Activity.values()).hasSize(9);
        assertThat(WorkflowRules.Activity.REQUEST_UNDER_REVIEW.staticId()).isEqualTo("request_under_reivew");
    }
}
