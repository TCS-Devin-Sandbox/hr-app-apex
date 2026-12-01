package com.tcs.hr.controller;

import com.tcs.hr.dto.LocationDtos.LocationDto;
import com.tcs.hr.dto.LocationDtos.LocationFacetFilter;
import com.tcs.hr.dto.LocationDtos.LocationPoint;
import com.tcs.hr.dto.LocationDtos.LocationRequest;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.service.LocationService;
import com.tcs.hr.support.Facets;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

// APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
// APEX: f101 P11 Search facets, export/f101/readable/application/pages/p00011.yaml:215.
// APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
// APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
@RestController
@RequestMapping("/api/locations")
@Tag(name = "Locations")
public class LocationController {

    private final LocationService service;

    LocationController(LocationService service) {
        this.service = service;
    }

    // APEX: f101 P11 Locations map, export/f101/readable/application/pages/p00011.yaml:84.
    @GetMapping
    @Operation(summary = "Map points (page 11): search, facets, sort, paging")
    public PageResponse<LocationPoint> points(@ParameterObject PageQuery query,
            @ParameterObject LocationFacetFilter filter) {
        return service.points(query, filter);
    }

    // APEX: f101 P11 Search facets, export/f101/readable/application/pages/p00011.yaml:215.
    @GetMapping("/facets")
    @Operation(summary = "Facet entries with counts for the current search and selections (page 11)")
    public Map<String, List<Facets.FacetValue>> facets(@RequestParam(required = false) String search,
            @ParameterObject LocationFacetFilter filter) {
        return service.facets(search, filter);
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    @PostMapping
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a location (page 14 CREATE); the id is generated")
    public LocationDto create(@Valid @RequestBody LocationRequest request) {
        return service.create(request);
    }

    // APEX: f101 P14 Initialize form Location Form, export/f101/readable/application/pages/p00014.yaml:771.
    @GetMapping("/{id}")
    @Operation(summary = "One location (page 14 form)")
    public LocationDto get(@PathVariable Integer id) {
        return service.get(id);
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    @PutMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Update a location (page 14 SAVE); 409 when rowVersion is stale")
    public LocationDto update(@PathVariable Integer id, @Valid @RequestBody LocationRequest request) {
        return service.update(id, request);
    }

    // APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a location (page 14 DELETE); 409 when rowVersion is stale or the row is referenced")
    public void delete(@PathVariable Integer id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }
}
