package com.hrapp.support;

import com.hrapp.common.error.ConflictException;
import com.hrapp.common.error.NotFoundException;
import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Test-only endpoints (test classpath) that exercise the shared security and error wiring. */
@RestController
@RequestMapping("/api/_probe")
public class SecurityProbeController {

    static final SortSpec SORT = SortSpec.of("name").defaultSort("name");

    public record Body(@NotBlank @Size(max = 5) String name) {
    }

    @GetMapping("/any")
    public Map<String, String> any() {
        return Map.of("user", CurrentUser.username());
    }

    @GetMapping("/manager")
    @PreAuthorize("hasRole('MANAGER')")
    public Map<String, String> manager() {
        return Map.of("user", CurrentUser.username());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> admin() {
        return Map.of("user", CurrentUser.username());
    }

    @PostMapping("/validate")
    public Body validate(@Valid @RequestBody Body body) {
        return body;
    }

    @GetMapping("/not-found")
    public void notFound() {
        throw NotFoundException.of("Employee", 999);
    }

    @GetMapping("/conflict")
    public void conflict() {
        throw new ConflictException("Request is not Draft");
    }

    @GetMapping("/boom")
    public void boom() {
        throw new IllegalStateException("secret internal detail");
    }

    @GetMapping("/page")
    public Map<String, Object> page(PageQuery query) {
        return Map.of("page", query.pageIndex(), "size", query.pageSize(), "sort", query.toSort(SORT).toString());
    }
}
