package com.tcs.hr.controller;

import com.tcs.hr.dto.LovItem;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.service.LovService;
import com.tcs.hr.service.LovService.CountryDto;
import com.tcs.hr.service.LovService.RegionDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Lists of values and the read-only COUNTRIES / REGIONS lookups. */
// APEX: f101 P6 Region facet, export/f101/readable/application/pages/p00006.yaml:257.
@RestController
@RequestMapping("/api")
@Tag(name = "Lookups")
public class LookupController {

    private final LovService lovs;

    LookupController(LovService lovs) {
        this.lovs = lovs;
    }

    // APEX: f101 shared LOVs, export/f101/readable/application/shared_components/lovs.yaml:2.
    @GetMapping("/lovs")
    @Operation(summary = "Names of the available lists of values")
    public List<String> lovNames() {
        return lovs.names();
    }

    // APEX: f101 shared LOVs, export/f101/readable/application/shared_components/lovs.yaml:2.
    @GetMapping("/lovs/{name}")
    @Operation(summary = "A list of values: managers, employees, departments, jobs, locations, countries, "
            + "request-reasons, task-priorities, task-states, workflow-states")
    public List<LovItem> lov(@PathVariable String name) {
        return lovs.get(name);
    }

    // APEX: f101 COUNTRIES LOV, export/f101/readable/application/shared_components/lovs.yaml:55–67.
    @GetMapping("/countries")
    @Operation(summary = "Countries with their region")
    public PageResponse<CountryDto> countries(@ParameterObject PageQuery query,
            @RequestParam(required = false) Integer regionId) {
        return lovs.countries(query, regionId);
    }

    // APEX: f101 P6 Region facet, export/f101/readable/application/pages/p00006.yaml:257–269.
    // APEX: f101 P6 Region facet, export/f101/readable/application/pages/p00006.yaml:257.
    @GetMapping("/regions")
    @Operation(summary = "Regions")
    public PageResponse<RegionDto> regions(@ParameterObject PageQuery query) {
        return lovs.regions(query);
    }
}
