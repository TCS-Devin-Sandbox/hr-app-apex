package com.tcs.hr.dto;

import com.tcs.hr.domain.Employee;
import com.tcs.hr.domain.Request;
import com.tcs.hr.domain.RequestStatus;
import com.tcs.hr.support.RowVersion;
import com.tcs.hr.workflow.WorkflowRules;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * A row of page 15 / the record of page 16.
 *
 * @param employeeName LOV EMPLOYEES of f101: first name, blank, last name
 * @param days         computed column "Days" of the primary report: end - start + 1
 * @param editable     true while the status is Draft (Save Only / Submit Request are offered)
 * @param rowVersion   checksum to send back on update and delete (lost-update check, U6)
 */
// APEX: f101 P15 Requests report, export/f101/readable/application/pages/p00015.yaml:41.
// APEX: f101 P16 Initialize Form, export/f101/readable/application/pages/p00016.yaml:844.
public record RequestDto(Long requestId, Integer employeeId, String employeeName, LocalDate startDate,
        LocalDate endDate, String reason, String status, long days, LocalDateTime created, LocalDateTime updated,
        boolean editable, String rowVersion) {

    // APEX: f101 P15 Requests report and Days column, export/f101/readable/application/pages/p00015.yaml:41.
    public static RequestDto from(Request r) {
        return from(r, r.getEmployee());
    }

    // APEX: f101 P15 Requests report and Days column, export/f101/readable/application/pages/p00015.yaml:41.
    // APEX: f101 P16 Submit Request / Draft condition, export/f101/readable/application/pages/p00016.yaml:658.
    public static RequestDto from(Request r, Employee e) {
        String name = e == null ? null : (e.getFirstName() == null ? "" : e.getFirstName()) + " " + e.getLastName();
        return new RequestDto(r.getRequestId(), r.getEmployeeId(), name, r.getStartDate(), r.getEndDate(),
                r.getReason(), r.getStatus(), WorkflowRules.inclusiveDays(r.getStartDate(), r.getEndDate()),
                r.getCreated(), r.getUpdated(), RequestStatus.DRAFT.dbValue().equals(r.getStatus()), version(r));
    }

    // APEX: f101 P16 Request Form prevent-lost-updates, export/f101/readable/application/pages/p00016.yaml:867.
    public static String version(Request r) {
        return RowVersion.of(r.getRequestId(), r.getEmployeeId(), r.getStartDate(), r.getEndDate(), r.getReason(),
                r.getStatus());
    }
}
