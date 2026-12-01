package com.tcs.hr.dto;

import com.tcs.hr.exception.BadRequestException;
import com.tcs.hr.support.SortSpec;
import io.swagger.v3.oas.annotations.Parameter;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

/**
 * The paging / sorting / search query parameters shared by all list endpoints. Declare it as a
 * controller method parameter with {@code @ParameterObject} (springdoc); Spring binds
 * {@code ?page=0&size=20&sort=lastName,desc&search=king}. Endpoint-specific filters are extra
 * {@code @RequestParam}s of the controller method.
 */
public class PageQuery {

    public static final int DEFAULT_SIZE = 20;
    public static final int MAX_SIZE = 1000;

    @Parameter(description = "Zero-based page index", example = "0")
    private Integer page;

    @Parameter(description = "Page size, 1.." + MAX_SIZE + " (default " + DEFAULT_SIZE + ")", example = "20")
    private Integer size;

    @Parameter(description = "Sort as property,direction; repeatable", example = "lastName,asc")
    private List<String> sort;

    @Parameter(description = "Case-insensitive text search over the endpoint's searchable columns")
    private String search;

    public PageQuery() {
    }

    public PageQuery(Integer page, Integer size, List<String> sort, String search) {
        this.page = page;
        this.size = size;
        this.sort = sort;
        this.search = search;
    }

    /** Page request with a validated sort; 400 for a negative page, a size outside 1..MAX_SIZE or an unknown sort property. */
    public Pageable toPageable(SortSpec sortSpec) {
        return PageRequest.of(pageIndex(), pageSize(), toSort(sortSpec));
    }

    public Sort toSort(SortSpec sortSpec) {
        return sortSpec.toSort(sort);
    }

    public int pageIndex() {
        int value = page == null ? 0 : page;
        if (value < 0) {
            // ASSUMPTION: A29
            throw BadRequestException.field("page", "must be greater than or equal to 0");
        }
        return value;
    }

    public int pageSize() {
        int value = size == null ? DEFAULT_SIZE : size;
        if (value < 1 || value > MAX_SIZE) {
            // ASSUMPTION: A29
            throw BadRequestException.field("size", "must be between 1 and " + MAX_SIZE);
        }
        return value;
    }

    public long offset() {
        return (long) pageIndex() * pageSize();
    }

    /** Trimmed search text, or null when absent or blank. */
    public String searchText() {
        return search == null || search.isBlank() ? null : search.trim();
    }

    public Integer getPage() {
        return page;
    }

    public void setPage(Integer page) {
        this.page = page;
    }

    public Integer getSize() {
        return size;
    }

    public void setSize(Integer size) {
        this.size = size;
    }

    public List<String> getSort() {
        return sort;
    }

    public void setSort(List<String> sort) {
        this.sort = sort;
    }

    public String getSearch() {
        return search;
    }

    public void setSearch(String search) {
        this.search = search;
    }
}
