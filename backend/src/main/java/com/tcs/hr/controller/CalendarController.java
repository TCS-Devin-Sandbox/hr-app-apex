package com.tcs.hr.controller;

import com.tcs.hr.dto.CalendarEvent;
import com.tcs.hr.service.CalendarService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
// APEX: export/f101/readable/application/pages/p00017.yaml:3
@RequestMapping("/api/calendar")
@Tag(name = "Calendar")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping
    @Operation(summary = "Calendar events (page 17): Approved, Submitted and Under Review requests overlapping the date range")
    public List<CalendarEvent> events(
            @Parameter(description = "First day of the range (ISO date); omitted = no lower bound")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @Parameter(description = "Last day of the range, inclusive (ISO date); omitted = no upper bound")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return calendarService.events(start, end);
    }
}
