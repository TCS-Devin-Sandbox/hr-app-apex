package com.hrapp.dashboard;

import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Calendar feed (page 17). Seed: 1 Draft, 2 Approved (today-10, 1 day), 3 Under Review (today+7..+11),
 * 4 Approved (today-20..-17), 5 Rejected, 6 Under Review (today+21..+25).
 */
class CalendarIT extends AbstractIntegrationTest {

    private static final String URL = "/api/calendar";

    private final LocalDate today = LocalDate.now();

    @Test
    void withoutTokenIs401() throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }

    @Test
    void everyRoleSeesAllEmployeesRequestsExceptDraftAndRejected() throws Exception {
        for (var role : com.hrapp.common.security.Role.values()) {
            mockMvc.perform(get(URL).with(as(role)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[*].requestId", contains(4, 2, 3, 6)));
        }
    }

    @Test
    void eventFieldsAndColours() throws Exception {
        LocalDate dbToday = jdbc.queryForObject("select current_date", LocalDate.class);
        mockMvc.perform(get(URL).with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].requestId").value(4))
                .andExpect(jsonPath("$[0].employeeId").value(110))
                .andExpect(jsonPath("$[0].startDate").value(dbToday.minusDays(20).toString()))
                .andExpect(jsonPath("$[0].endDate").value(dbToday.minusDays(17).toString()))
                .andExpect(jsonPath("$[0].reason").value("Sick Leave"))
                .andExpect(jsonPath("$[0].status").value("Approved"))
                .andExpect(jsonPath("$[0].display").value("John Chen"))
                .andExpect(jsonPath("$[0].days").value(4))
                .andExpect(jsonPath("$[0].cssClass").value("apex-cal-green"))
                .andExpect(jsonPath("$[1].days").value(1))
                .andExpect(jsonPath("$[1].cssClass").value("apex-cal-green"))
                .andExpect(jsonPath("$[2].status").value("Under Review"))
                .andExpect(jsonPath("$[2].display").value("Diana Nguyen"))
                .andExpect(jsonPath("$[2].days").value(5))
                .andExpect(jsonPath("$[2].cssClass").value("apex-cal-gray"));
    }

    @Test
    void submittedIsShownGray() throws Exception {
        jdbc.update("update requests set status = 'Submitted' where request_id = 1");
        mockMvc.perform(get(URL).with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[?(@.requestId == 1)].cssClass", contains("apex-cal-gray")));
    }

    @Test
    void rangeSelectsOverlappingEvents() throws Exception {
        LocalDate dbToday = jdbc.queryForObject("select current_date", LocalDate.class);
        mockMvc.perform(get(URL).param("start", dbToday.toString()).param("end", dbToday.plusDays(14).toString())
                        .with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].requestId", contains(3)));
        // boundaries are inclusive: request 3 runs today+7 .. today+11
        mockMvc.perform(get(URL).param("start", dbToday.plusDays(11).toString()).param("end", dbToday.plusDays(11).toString())
                        .with(asEmployee()))
                .andExpect(jsonPath("$[*].requestId", contains(3)));
        mockMvc.perform(get(URL).param("start", dbToday.plusDays(12).toString()).param("end", dbToday.plusDays(20).toString())
                        .with(asEmployee()))
                .andExpect(jsonPath("$", hasSize(0)));
        mockMvc.perform(get(URL).param("start", dbToday.minusDays(1).toString()).with(asEmployee()))
                .andExpect(jsonPath("$[*].requestId", contains(3, 6)));
        mockMvc.perform(get(URL).param("end", dbToday.minusDays(1).toString()).with(asEmployee()))
                .andExpect(jsonPath("$[*].requestId", contains(4, 2)));
    }

    @Test
    void requestEndingBeforeItStartsKeepsItsLegacyDayCount() throws Exception {
        // no validation in the legacy app (W3): such a request is auto-approved and shown
        jdbc.update("update requests set end_date = start_date - 3 where request_id = 2");
        LocalDate dbToday = jdbc.queryForObject("select current_date", LocalDate.class);
        mockMvc.perform(get(URL).param("start", dbToday.minusDays(10).toString()).param("end", dbToday.minusDays(10).toString())
                        .with(asEmployee()))
                .andExpect(jsonPath("$[*].requestId", contains(2)))
                .andExpect(jsonPath("$[0].days").value(-2));
    }

    @Test
    void invalidRangeIs400() throws Exception {
        mockMvc.perform(get(URL).param("start", today.toString()).param("end", today.minusDays(1).toString())
                        .with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("end"));
        mockMvc.perform(get(URL).param("start", "01/03/2024").with(asEmployee()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("start"));
    }
}
