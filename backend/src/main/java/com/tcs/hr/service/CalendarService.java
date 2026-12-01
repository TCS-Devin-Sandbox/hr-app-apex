package com.tcs.hr.service;

import com.tcs.hr.dto.CalendarEvent;
import com.tcs.hr.exception.BadRequestException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Calendar feed (page 17): requests of all employees that are Approved, Submitted or Under Review. */
// APEX: f101 P17 Calendar region, export/f101/readable/application/pages/p00017.yaml:84.
@Service
@Transactional(readOnly = true)
public class CalendarService {

    static final String CALENDAR_SQL = """
            SELECT r.request_id, r.employee_id, r.start_date, r.end_date, r.reason, r.status,
                   coalesce(e.first_name, '') || ' ' || e.last_name AS display,
                   r.end_date - r.start_date + 1 AS days,
                   CASE r.status WHEN 'Approved' THEN 'apex-cal-green' ELSE 'apex-cal-gray' END AS css_class
              FROM requests r
              JOIN employees e ON e.employee_id = r.employee_id
             WHERE r.status IN ('Approved', 'Submitted', 'Under Review')
            """;

    private final JdbcTemplate jdbc;

    public CalendarService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * Events that overlap [start, end] (both inclusive, both optional). A request whose end date
     * lies before its start date (possible, W3) is placed on its start date.
     */
    // APEX: f101 P17 Calendar region, export/f101/readable/application/pages/p00017.yaml:84.
    public List<CalendarEvent> events(LocalDate start, LocalDate end) {
        if (start != null && end != null && end.isBefore(start)) {
            // ASSUMPTION: A29
            throw BadRequestException.field("end", "must not be before start");
        }
        StringBuilder sql = new StringBuilder(CALENDAR_SQL);
        List<Object> args = new ArrayList<>();
        if (start != null) {
            sql.append(" AND greatest(r.end_date, r.start_date) >= ?");
            args.add(start);
        }
        if (end != null) {
            sql.append(" AND r.start_date <= ?");
            args.add(end);
        }
        sql.append(" ORDER BY r.start_date, r.request_id");
        return jdbc.query(sql.toString(), (rs, i) -> new CalendarEvent(rs.getLong("request_id"), rs.getInt("employee_id"),
                rs.getObject("start_date", LocalDate.class), rs.getObject("end_date", LocalDate.class),
                rs.getString("reason"), rs.getString("status"), rs.getString("display"), rs.getInt("days"),
                rs.getString("css_class")), args.toArray());
    }
}
