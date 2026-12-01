package com.tcs.hr.service;

import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.RowVersion;
import com.tcs.hr.domain.Country;
import com.tcs.hr.domain.Location;
import com.tcs.hr.repository.CountryRepository;
import com.tcs.hr.repository.LocationRepository;
import com.tcs.hr.dto.LocationDtos.LocationDto;
import com.tcs.hr.dto.LocationDtos.LocationFacetFilter;
import com.tcs.hr.dto.LocationDtos.LocationPoint;
import com.tcs.hr.dto.LocationDtos.LocationRequest;
import com.tcs.hr.support.Facets;
import com.tcs.hr.support.Jdbc;
import com.tcs.hr.support.SqlPage;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/** Locations: faceted map of page 11 and the form of page 14. All authenticated roles may write. */
// APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
// APEX: f101 P11 Search facets, export/f101/readable/application/pages/p00011.yaml:215.
// APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
// APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
@Service
@Transactional
public class LocationService {

    /** Region query of page 11. Inner join: only locations with a department, one row per department. */
    static final String POINTS = """
            SELECT d.department_name, l.location_id, l.street_address, l.postal_code, l.city, l.state_province,
                   l.country_id, l.latitude, l.longitude,
                   concat(l.street_address, CASE WHEN l.postal_code IS NOT NULL THEN ', ' || l.postal_code END,
                          ', ', l.city, CASE WHEN l.state_province IS NOT NULL THEN ', ' || l.state_province END) AS tooltip
              FROM locations l
              JOIN departments d ON d.location_id = l.location_id""";

    /** The map has no order; the API orders by location id unless asked otherwise. */
    static final SortSpec SORT = SortSpec.of()
            .map("locationId", "location_id")
            .map("departmentName", "department_name")
            .map("city", "city")
            .map("stateProvince", "state_province")
            .map("countryId", "country_id")
            .defaultSort("locationId");

    static final Facets FACETS = Facets.of()
            .facet("departmentName", "department_name")
            .facet("city", "city")
            .facet("stateProvince", "state_province")
            .facet("countryId", "country_id");

    private static final String[] SEARCH = {"street_address", "postal_code", "city", "state_province", "country_id"};

    private final LocationRepository repository;
    private final CountryRepository countries;
    private final NamedParameterJdbcTemplate jdbc;

    LocationService(LocationRepository repository, CountryRepository countries, NamedParameterJdbcTemplate jdbc) {
        this.repository = repository;
        this.countries = countries;
        this.jdbc = jdbc;
    }

    // APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
    @Transactional(readOnly = true)
    public PageResponse<LocationPoint> points(PageQuery query, LocationFacetFilter filter) {
        MapSqlParameterSource params = new MapSqlParameterSource();
        String where = " where 1 = 1" + Facets.search(query.searchText(), params, SEARCH)
                + FACETS.where(filter.selected(), null, params);
        return SqlPage.fetch(jdbc, "select * from (" + POINTS + ") p" + where, params, query, SORT,
                "location_id asc, department_name asc",
                (rs, i) -> new LocationPoint(rs.getString("department_name"), rs.getInt("location_id"),
                        rs.getString("street_address"), rs.getString("postal_code"), rs.getString("city"),
                        rs.getString("state_province"), rs.getString("country_id"), Jdbc.decimal(rs, "latitude"),
                        Jdbc.decimal(rs, "longitude"), rs.getString("tooltip")));
    }

    // APEX: f101 P11 Search facets, export/f101/readable/application/pages/p00011.yaml:215.
    @Transactional(readOnly = true)
    public Map<String, List<Facets.FacetValue>> facets(String search, LocationFacetFilter filter) {
        MapSqlParameterSource params = new MapSqlParameterSource();
        String searchWhere = Facets.search(search, params, SEARCH);
        return FACETS.counts(jdbc, POINTS, searchWhere, params, filter.selected());
    }

    // APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
    @Transactional(readOnly = true)
    public LocationDto get(Integer id) {
        return dto(find(id));
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    public LocationDto create(LocationRequest request) {
        Location l = new Location();
        apply(l, request);
        return dto(repository.saveAndFlush(l));
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    public LocationDto update(Integer id, LocationRequest request) {
        Location l = find(id);
        RowVersion.check(request.rowVersion(), LocationDto.rowVersion(l));
        apply(l, request);
        return dto(repository.saveAndFlush(l));
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    public void delete(Integer id, String rowVersion) {
        Location l = find(id);
        RowVersion.check(rowVersion, LocationDto.rowVersion(l));
        repository.delete(l);
        repository.flush();
    }

    private Location find(Integer id) {
        return repository.findById(id).orElseThrow(() -> NotFoundException.of("Location", id));
    }

    private LocationDto dto(Location l) {
        String countryName = l.getCountryId() == null ? null
                : countries.findById(l.getCountryId()).map(Country::getCountryName).orElse(null);
        return LocationDto.of(l, countryName);
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    private static void apply(Location l, LocationRequest r) {
        l.setStreetAddress(r.streetAddress());
        l.setPostalCode(r.postalCode());
        l.setCity(r.city());
        l.setStateProvince(r.stateProvince());
        l.setCountryId(r.countryId());
        l.setLatitude(r.latitude());
        l.setLongitude(r.longitude());
    }
}
