package com.tcs.hr.controller;

import com.tcs.hr.dto.JobDtos.CurrentEmployee;
import com.tcs.hr.dto.JobDtos.JobDto;
import com.tcs.hr.dto.JobDtos.PastEmployee;
import com.tcs.hr.dto.PageQuery;
import com.tcs.hr.dto.PageResponse;
import com.tcs.hr.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
// APEX: export/f101/readable/application/pages/p00008.yaml:629
@RequestMapping("/api/jobs")
@Tag(name = "Jobs")
public class JobController {

    private final JobService service;

    JobController(JobService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Job titles with employee counts and salary aggregates (page 8 master grid)")
    public PageResponse<JobDto> list(@ParameterObject PageQuery query) {
        return service.list(query);
    }

    @GetMapping("/{id}/current-employees")
    @Operation(summary = "Employees currently in the job (page 8 detail grid)")
    public PageResponse<CurrentEmployee> currentEmployees(@PathVariable String id, @ParameterObject PageQuery query) {
        return service.currentEmployees(id, query);
    }

    @GetMapping("/{id}/past-employees")
    @Operation(summary = "Job history entries of the job (page 8 detail grid)")
    public PageResponse<PastEmployee> pastEmployees(@PathVariable String id, @ParameterObject PageQuery query) {
        return service.pastEmployees(id, query);
    }
}
