package com.tcs.hr.dto;

import static com.tcs.hr.exception.ApexMessages.REQUIRED_SUFFIX;

import com.tcs.hr.support.RowVersion;
import com.tcs.hr.domain.Location;
import com.tcs.hr.support.HrText;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** DTOs of Locations (page 11) and the Location Form (page 14). */
// APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
// APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
public final class LocationDtos {

    private LocationDtos() {
    }

    /** Body of the Location Form: no trimming, an empty string is NULL (Oracle). */
    public record LocationRequest(
            @Size(max = 40) String streetAddress,
            // ASSUMPTION: A21 (APEX built-in APEX.PAGE_ITEM_IS_REQUIRED default; not in export)
            // APEX: f101 P14 City, export/f101/readable/application/pages/p00014.yaml:311–343
            @NotNull(message = "City" + REQUIRED_SUFFIX) @Size(max = 30) String city,
            @Size(max = 12) String postalCode,
            String countryId,
            @Size(max = 25) String stateProvince,
            BigDecimal latitude,
            BigDecimal longitude,
            @Schema(description = "Row checksum from the last read; required on PUT, ignored on POST") String rowVersion) {

        public LocationRequest {
            streetAddress = HrText.emptyToNull(streetAddress);
            city = HrText.emptyToNull(city);
            postalCode = HrText.emptyToNull(postalCode);
            countryId = HrText.emptyToNull(countryId);
            stateProvince = HrText.emptyToNull(stateProvince);
        }
    }

    /** A LOCATIONS row with the display value of its country and the lost-update checksum. */
    public record LocationDto(Integer locationId, String streetAddress, String postalCode, String city,
                              String stateProvince, String countryId, String countryName, BigDecimal latitude,
                              BigDecimal longitude, String rowVersion) {

        // APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
        public static LocationDto of(Location l, String countryName) {
            return new LocationDto(l.getLocationId(), l.getStreetAddress(), l.getPostalCode(), l.getCity(),
                    l.getStateProvince(), l.getCountryId(), countryName, l.getLatitude(), l.getLongitude(), rowVersion(l));
        }

        // APEX: f101 P14 Location Form prevent-lost-updates, export/f101/readable/application/pages/p00014.yaml:794.
        public static String rowVersion(Location l) {
            return RowVersion.of(l.getLocationId(), l.getStreetAddress(), l.getPostalCode(), l.getCity(),
                    l.getStateProvince(), l.getCountryId(), l.getLatitude(), l.getLongitude());
        }
    }

    /**
     * One point of the page 11 map: one row per department, so a location with several
     * departments appears several times with the same {@code locationId}.
     */
    public record LocationPoint(String departmentName, Integer locationId, String streetAddress, String postalCode,
                                String city, String stateProvince, String countryId, BigDecimal latitude,
                                BigDecimal longitude, String tooltip) {
    }

    /** Facet selections of page 11 (checkbox groups; values of one facet are OR-ed). */
    public record LocationFacetFilter(
            @Parameter(description = "Department facet; repeatable") List<String> departmentName,
            @Parameter(description = "City facet; repeatable") List<String> city,
            @Parameter(description = "State Province facet; repeatable") List<String> stateProvince,
            @Parameter(description = "Country facet (2-letter id); repeatable") List<String> countryId) {

        public Map<String, List<String>> selected() {
            Map<String, List<String>> map = new LinkedHashMap<>();
            map.put("departmentName", departmentName);
            map.put("city", city);
            map.put("stateProvince", stateProvince);
            map.put("countryId", countryId);
            return map;
        }
    }
}
