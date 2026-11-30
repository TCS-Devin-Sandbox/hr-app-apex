package com.hrapp.requests;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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

@RestController
@RequestMapping("/api/requests")
@Tag(name = "Requests", description = "Leave requests: pages 15 and 16")
public class RequestController {

    private final RequestService service;

    public RequestController(RequestService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "All requests (no owner filter), default sort requestId desc")
    public PageResponse<RequestDto> list(@ParameterObject PageQuery query,
            @RequestParam(required = false) List<String> status,
            @RequestParam(required = false) Integer employeeId,
            @RequestParam(required = false) String reason,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDateTo,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDateTo) {
        return service.list(query, status, employeeId, reason, startDateFrom, startDateTo, endDateFrom, endDateTo);
    }

    @GetMapping("/{id}")
    public RequestDto get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Save Only (submit=false, status Draft) or Submit Request (submit=true, starts the workflow)")
    public RequestDto create(@Valid @RequestBody RequestInput input,
            @RequestParam(defaultValue = "false") boolean submit, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.create(input, submit, user);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Save or submit a Draft request; 409 when it is not Draft or the rowVersion is stale")
    public RequestDto update(@PathVariable Long id, @Valid @RequestBody RequestInput input,
            @RequestParam(defaultValue = "false") boolean submit, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.update(id, input, submit, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete in any status; workflow instance and task are kept")
    public void delete(@PathVariable Long id, @RequestParam(required = false) String rowVersion) {
        service.delete(id, rowVersion);
    }
}
