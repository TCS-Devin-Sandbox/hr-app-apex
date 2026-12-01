package com.hrapp.common.paging;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.function.Function;

/**
 * Page envelope returned by every list endpoint.
 *
 * @param content       rows of this page
 * @param page          zero-based page index
 * @param size          requested page size
 * @param totalElements total number of rows matching the filter
 * @param totalPages    total number of pages
 * @param sort          applied sort as {@code property,direction} in API property names when known
 */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages, List<String> sort) {

    public static <T> PageResponse<T> of(Page<T> page) {
        return of(page, Function.identity());
    }

    /** Maps the entities of a Spring Data page to DTOs. */
    public static <E, T> PageResponse<T> of(Page<E> page, Function<? super E, ? extends T> mapper) {
        List<T> content = page.getContent().stream().<T>map(mapper).toList();
        return new PageResponse<>(content, page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), describe(page.getSort()));
    }

    /** For hand-written queries (JdbcClient / native SQL) that count separately. */
    public static <T> PageResponse<T> of(List<T> content, int page, int size, long totalElements, List<String> sort) {
        int totalPages = size <= 0 ? 0 : (int) ((totalElements + size - 1) / size);
        return new PageResponse<>(List.copyOf(content), page, size, totalElements, totalPages, sort == null ? List.of() : sort);
    }

    private static List<String> describe(Sort sort) {
        return sort.stream().map(o -> o.getProperty() + "," + o.getDirection().name().toLowerCase()).toList();
    }
}
