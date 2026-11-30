package com.hrapp.requests;

import com.hrapp.common.util.RowVersion;
import com.hrapp.domain.RequestStatus;
import com.hrapp.domain.entity.Employee;
import com.hrapp.domain.entity.Request;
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
public record RequestDto(Long requestId, Integer employeeId, String employeeName, LocalDate startDate,
        LocalDate endDate, String reason, String status, long days, LocalDateTime created, LocalDateTime updated,
        boolean editable, String rowVersion) {

    public static RequestDto from(Request r) {
        return from(r, r.getEmployee());
    }

    public static RequestDto from(Request r, Employee e) {
        String name = e == null ? null : (e.getFirstName() == null ? "" : e.getFirstName()) + " " + e.getLastName();
        return new RequestDto(r.getRequestId(), r.getEmployeeId(), name, r.getStartDate(), r.getEndDate(),
                r.getReason(), r.getStatus(), WorkflowRules.inclusiveDays(r.getStartDate(), r.getEndDate()),
                r.getCreated(), r.getUpdated(), RequestStatus.DRAFT.dbValue().equals(r.getStatus()), version(r));
    }

    static String version(Request r) {
        return RowVersion.of(r.getRequestId(), r.getEmployeeId(), r.getStartDate(), r.getEndDate(), r.getReason(),
                r.getStatus());
    }
}
