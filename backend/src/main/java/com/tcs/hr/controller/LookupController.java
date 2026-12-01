package com.tcs.hr.controller;

import com.tcs.hr.domain.Country;
import com.tcs.hr.domain.Region;
import com.tcs.hr.dto.LovItem;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.repository.CountryRepository;
import com.tcs.hr.repository.RegionRepository;
import com.tcs.hr.service.LovService;
import com.tcs.hr.support.SortSpec;
import com.tcs.hr.support.Specs;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Lists of values and the read-only COUNTRIES / REGIONS lookups. */
@RestController
// APEX: export/f101/readable/application/shared_components/lovs.yaml:2
@RequestMapping("/api")
@Tag(name = "Lookups")
public class LookupController {

    public record CountryDto(String countryId, String countryName, Integer regionId, String regionName) {
    }

    public record RegionDto(Integer regionId, String regionName) {
    }

    private static final SortSpec COUNTRY_SORT = SortSpec.of("countryId", "countryName", "regionId")
            .map("regionName", "region.regionName").defaultSort("countryName");
    private static final SortSpec REGION_SORT = SortSpec.of("regionId", "regionName").defaultSort("regionId");

    private final LovService lovs;
    private final CountryRepository countries;
    private final RegionRepository regions;

    LookupController(LovService lovs, CountryRepository countries, RegionRepository regions) {
        this.lovs = lovs;
        this.countries = countries;
        this.regions = regions;
    }

    @GetMapping("/lovs")
    @Operation(summary = "Names of the available lists of values")
    public List<String> lovNames() {
        return lovs.names();
    }

    @GetMapping("/lovs/{name}")
    @Operation(summary = "A list of values: managers, employees, departments, jobs, locations, countries, "
            + "request-reasons, task-priorities, task-states, workflow-states")
    public List<LovItem> lov(@PathVariable String name) {
        return lovs.get(name);
    }

    @GetMapping("/countries")
    @Transactional(readOnly = true)
    @Operation(summary = "Countries with their region")
    public PageResponse<CountryDto> countries(@ParameterObject PageQuery query,
            @RequestParam(required = false) Integer regionId) {
        Specification<Country> spec = Specs.<Country>eq("regionId", regionId)
                .and(Specs.contains(query.searchText(), "countryId", "countryName", "region.regionName"));
        return PageResponse.of(countries.findAll(spec, query.toPageable(COUNTRY_SORT)),
                c -> new CountryDto(c.getCountryId(), c.getCountryName(), c.getRegionId(),
                        c.getRegion() == null ? null : c.getRegion().getRegionName()));
    }

    @GetMapping("/regions")
    @Transactional(readOnly = true)
    @Operation(summary = "Regions")
    public PageResponse<RegionDto> regions(@ParameterObject PageQuery query) {
        Specification<Region> spec = Specs.contains(query.searchText(), "regionName");
        return PageResponse.of(regions.findAll(spec, query.toPageable(REGION_SORT)),
                r -> new RegionDto(r.getRegionId(), r.getRegionName()));
    }
}
