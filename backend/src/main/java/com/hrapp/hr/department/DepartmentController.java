package com.hrapp.hr.department;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.hr.department.DepartmentDtos.DepartmentCard;
import com.hrapp.hr.department.DepartmentDtos.DepartmentDto;
import com.hrapp.hr.department.DepartmentDtos.DepartmentFacetFilter;
import com.hrapp.hr.department.DepartmentDtos.DepartmentRequest;
import com.hrapp.hr.support.Facets;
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

@RestController
// APEX: export/f101/readable/application/pages/p00006.yaml:3 and p00013.yaml:3
@RequestMapping("/api/departments")
@Tag(name = "Departments")
public class DepartmentController {

    private final DepartmentService service;

    DepartmentController(DepartmentService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Department cards (page 6): search, facets, order by, paging")
    public PageResponse<DepartmentCard> cards(@ParameterObject PageQuery query,
            @ParameterObject DepartmentFacetFilter filter) {
        return service.cards(query, filter);
    }

    @GetMapping("/facets")
    @Operation(summary = "Facet entries with counts for the current search and selections (page 6)")
    public Map<String, List<Facets.FacetValue>> facets(@RequestParam(required = false) String search,
            @ParameterObject DepartmentFacetFilter filter) {
        return service.facets(search, filter);
    }

    @PostMapping
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a department (page 13 CREATE); the id is generated")
    public DepartmentDto create(@Valid @RequestBody DepartmentRequest request) {
        return service.create(request);
    }

    @GetMapping("/{id}")
    @Operation(summary = "One department (page 13 form)")
    public DepartmentDto get(@PathVariable Integer id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @Operation(summary = "Update a department (page 13 SAVE); 409 when rowVersion is stale")
    public DepartmentDto update(@PathVariable Integer id, @Valid @RequestBody DepartmentRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole(\'EMPLOYEE\')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a department (page 13 DELETE); 409 when rowVersion is stale or the row is referenced")
    public void delete(@PathVariable Integer id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }
}
