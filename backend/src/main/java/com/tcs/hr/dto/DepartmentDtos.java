package com.tcs.hr.dto;

import static com.tcs.hr.exception.ApexMessages.REQUIRED_SUFFIX;

import com.tcs.hr.support.RowVersion;
import com.tcs.hr.domain.Department;
import com.tcs.hr.support.HrText;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** DTOs of Departments (page 6) and the Department Form (page 13). */
// APEX: f101 P6 Search Results cards, export/f101/readable/application/pages/p00006.yaml:84.
// APEX: f101 P13 Initialize form Department Form, export/f101/readable/application/pages/p00013.yaml:541.
public final class DepartmentDtos {

    private DepartmentDtos() {
    }

    /** APEX: f101 P13 Department Form, export/f101/readable/application/pages/p00013.yaml:184–223. */
    public record DepartmentRequest(
            // ASSUMPTION: A21 (APEX built-in APEX.PAGE_ITEM_IS_REQUIRED default; not in export)
            @NotNull(message = "Department Name" + REQUIRED_SUFFIX) @Size(max = 30) String departmentName,
            Integer managerId,
            Integer locationId,
            @Schema(description = "Row checksum from the last read; required on PUT, ignored on POST") String rowVersion) {

        public DepartmentRequest {
            departmentName = HrText.emptyToNull(departmentName);
        }
    }

    /** A DEPARTMENTS row with the display values of its LOV columns and the lost-update checksum. */
    public record DepartmentDto(Integer departmentId, String departmentName, Integer managerId, String managerName,
                                Integer locationId, String rowVersion) {

        // APEX: f101 P13 Initialize form Department Form, export/f101/readable/application/pages/p00013.yaml:541.
        public static DepartmentDto of(Department d, String managerName) {
            return new DepartmentDto(d.getDepartmentId(), d.getDepartmentName(), d.getManagerId(), managerName,
                    d.getLocationId(), rowVersion(d));
        }

        // APEX: f101 P13 Department Form prevent-lost-updates, export/f101/readable/application/pages/p00013.yaml:564.
        public static String rowVersion(Department d) {
            return RowVersion.of(d.getDepartmentId(), d.getDepartmentName(), d.getManagerId(), d.getLocationId());
        }
    }

    /** One card of the page 6 Search Results region. */
    public record DepartmentCard(Integer departmentId, String departmentName, Integer managerId, String streetAddress,
                                 String postalCode, String city, String stateProvince, String countryId,
                                 String regionName, String title, String subtitle, String body, String secondaryBody) {
    }

    /** Facet selections of page 6 (checkbox groups; values of one facet are OR-ed). */
    public record DepartmentFacetFilter(
            @Parameter(description = "City facet; repeatable") List<String> city,
            @Parameter(description = "State Province facet; repeatable") List<String> stateProvince,
            @Parameter(description = "Country facet (2-letter id); repeatable") List<String> countryId,
            @Parameter(description = "Region facet; repeatable") List<String> regionName) {

        public Map<String, List<String>> selected() {
            Map<String, List<String>> map = new LinkedHashMap<>();
            map.put("city", city);
            map.put("stateProvince", stateProvince);
            map.put("countryId", countryId);
            map.put("regionName", regionName);
            return map;
        }
    }
}
