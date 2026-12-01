package com.tcs.hr.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Read models of the Employee Hierarchy (page 4) and Employee Details (page 5) regions. */
// APEX: f101 P4 Hierarchy tree, export/f101/readable/application/pages/p00004.yaml:84.
// APEX: f101 P5 Hierarchy region, export/f101/readable/application/pages/p00005.yaml:1268.
// APEX: f101 P5 Department region, export/f101/readable/application/pages/p00005.yaml:876.
// APEX: f101 P5 Job History region, export/f101/readable/application/pages/p00005.yaml:607.
public final class EmployeeDetailsDtos {

    private EmployeeDetailsDtos() {
    }

    /**
     * Node of the page 4 tree. {@code status}: 0 leaf, 1 root (expanded), -1 other (collapsed);
     * a root without reports is a leaf (0), as in the CASE of the page query.
     */
    public record HierarchyNode(Integer employeeId, String employeeName, Integer managerId, String jobTitle,
                                int level, int status, List<HierarchyNode> children) {
    }

    /**
     * Node of the page 5 management chain, top manager first ({@code hierarchyLevel} 1), the
     * selected employee last. {@code employeeName} is "First Last (Job Title)".
     */
    public record ChainNode(Integer employeeId, String employeeName, Integer managerId, String jobTitle,
                            int hierarchyLevel) {
    }

    /** The single row of the page 5 Department report. */
    public record EmployeeDepartment(Integer departmentId, String departmentName, Integer managerId, String managerName,
                                     String streetAddress, String postalCode, String city, String stateProvince,
                                     String countryName, String regionName) {
    }

    /** Row of the page 5 Job History report. */
    public record JobHistoryRow(LocalDate startDate, LocalDate endDate, BigDecimal years, String jobTitle,
                                String departmentName) {
    }
}
