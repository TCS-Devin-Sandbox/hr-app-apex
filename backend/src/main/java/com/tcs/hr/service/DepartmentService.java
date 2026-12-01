package com.tcs.hr.service;

import com.tcs.hr.exception.NotFoundException;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.RowVersion;
import com.tcs.hr.domain.Department;
import com.tcs.hr.repository.DepartmentRepository;
import com.tcs.hr.dto.DepartmentDtos.DepartmentCard;
import com.tcs.hr.dto.DepartmentDtos.DepartmentDto;
import com.tcs.hr.dto.DepartmentDtos.DepartmentFacetFilter;
import com.tcs.hr.dto.DepartmentDtos.DepartmentRequest;
import com.tcs.hr.support.Facets;
import com.tcs.hr.support.Jdbc;
import com.tcs.hr.support.SqlPage;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/** Departments: faceted cards of page 6 and the form of page 13. All authenticated roles may write. */
// APEX: f101 P6 Search Results cards, export/f101/readable/application/pages/p00006.yaml:84.
// APEX: f101 P6 Search facets, export/f101/readable/application/pages/p00006.yaml:206.
// APEX: f101 P13 Initialize form Department Form, export/f101/readable/application/pages/p00013.yaml:541.
// APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
@Service
@Transactional
public class DepartmentService {

    /** Region query of page 6. Inner joins hide departments without location / country / region. */
    static final String CARDS = """
            SELECT d.department_id, d.department_name, d.manager_id, l.street_address, l.postal_code, l.city,
                   l.state_province, c.country_id, r.region_name,
                   d.department_name AS title,
                   nullif(concat(l.city, CASE WHEN l.state_province IS NOT NULL THEN ', ' || l.state_province END), '') AS subtitle,
                   nullif(concat(l.street_address, CASE WHEN l.postal_code IS NOT NULL THEN ', ' || l.postal_code END), '') AS body,
                   concat(c.country_id, ', ', r.region_name) AS secondary_body
              FROM departments d
              JOIN locations l ON d.location_id = l.location_id
              JOIN countries c ON c.country_id = l.country_id
              JOIN regions   r ON r.region_id = c.region_id""";

    /** DEPARTMENT_NAME (default) and STATE_PROVINCE are the order-by keys of the page; the rest is additive. */
    static final SortSpec SORT = SortSpec.of()
            .map("departmentName", "department_name")
            .map("stateProvince", "state_province")
            .map("departmentId", "department_id")
            .map("city", "city")
            .map("countryId", "country_id")
            .map("regionName", "region_name")
            .defaultSort("departmentName");

    static final Facets FACETS = Facets.of()
            .facet("city", "city")
            .facet("stateProvince", "state_province")
            .facet("countryId", "country_id")
            .facet("regionName", "region_name");

    /** P6_SEARCH columns that exist in the query (COUNTRY_NAME does not). */
    private static final String[] SEARCH = {"department_name", "street_address", "postal_code", "city",
            "state_province", "country_id", "region_name"};

    private final DepartmentRepository repository;
    private final EmployeeLabels.Loader labels;
    private final NamedParameterJdbcTemplate jdbc;

    DepartmentService(DepartmentRepository repository, EmployeeLabels.Loader labels, NamedParameterJdbcTemplate jdbc) {
        this.repository = repository;
        this.labels = labels;
        this.jdbc = jdbc;
    }

    // APEX: f101 P6 Search Results cards, export/f101/readable/application/pages/p00006.yaml:84.
    @Transactional(readOnly = true)
    public PageResponse<DepartmentCard> cards(PageQuery query, DepartmentFacetFilter filter) {
        MapSqlParameterSource params = new MapSqlParameterSource();
        String where = " where 1 = 1" + Facets.search(query.searchText(), params, SEARCH)
                + FACETS.where(filter.selected(), null, params);
        return SqlPage.fetch(jdbc, "select * from (" + CARDS + ") c" + where, params, query, SORT, "department_id asc",
                (rs, i) -> new DepartmentCard(rs.getInt("department_id"), rs.getString("department_name"),
                        Jdbc.integer(rs, "manager_id"), rs.getString("street_address"), rs.getString("postal_code"),
                        rs.getString("city"), rs.getString("state_province"), rs.getString("country_id"),
                        rs.getString("region_name"), rs.getString("title"), rs.getString("subtitle"),
                        rs.getString("body"), rs.getString("secondary_body")));
    }

    // APEX: f101 P6 Search facets, export/f101/readable/application/pages/p00006.yaml:206.
    @Transactional(readOnly = true)
    public Map<String, List<Facets.FacetValue>> facets(String search, DepartmentFacetFilter filter) {
        MapSqlParameterSource params = new MapSqlParameterSource();
        String searchWhere = Facets.search(search, params, SEARCH);
        return FACETS.counts(jdbc, CARDS, searchWhere, params, filter.selected());
    }

    // APEX: f101 P13 Initialize form Department Form, export/f101/readable/application/pages/p00013.yaml:541.
    @Transactional(readOnly = true)
    public DepartmentDto get(Integer id) {
        return dto(find(id));
    }

    // APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
    public DepartmentDto create(DepartmentRequest request) {
        Department d = new Department();
        apply(d, request);
        return dto(repository.saveAndFlush(d));
    }

    // APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
    public DepartmentDto update(Integer id, DepartmentRequest request) {
        Department d = find(id);
        RowVersion.check(request.rowVersion(), DepartmentDto.rowVersion(d));
        apply(d, request);
        return dto(repository.saveAndFlush(d));
    }

    // APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
    public void delete(Integer id, String rowVersion) {
        Department d = find(id);
        RowVersion.check(rowVersion, DepartmentDto.rowVersion(d));
        repository.delete(d);
        repository.flush();
    }

    private Department find(Integer id) {
        return repository.findById(id).orElseThrow(() -> NotFoundException.of("Department", id));
    }

    private DepartmentDto dto(Department d) {
        return DepartmentDto.of(d, labels.forManagers(Collections.singletonList(d.getManagerId()))
                .employeeName(d.getManagerId()));
    }

    // APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
    private static void apply(Department d, DepartmentRequest r) {
        d.setDepartmentName(r.departmentName());
        d.setManagerId(r.managerId());
        d.setLocationId(r.locationId());
    }
}
