package com.tcs.hr.support;

import com.tcs.hr.exception.BadRequestException;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Whitelist of the sortable properties of one list endpoint: API name to entity property path
 * (or SQL column for native queries). Unknown names give HTTP 400, so clients cannot sort by
 * arbitrary columns.
 *
 * <pre>
 * static final SortSpec SORT = SortSpec.of("employeeId", "lastName", "hireDate")
 *         .map("departmentName", "department.departmentName")
 *         .defaultSort("employeeId,asc");
 * </pre>
 */
public final class SortSpec {

    private final Map<String, String> properties = new LinkedHashMap<>();
    private List<String> defaultSort = List.of();

    private SortSpec() {
    }

    /** Properties whose API name equals the entity property name. */
    public static SortSpec of(String... names) {
        SortSpec spec = new SortSpec();
        for (String name : names) {
            spec.properties.put(name, name);
        }
        return spec;
    }

    public SortSpec map(String apiName, String target) {
        properties.put(apiName, target);
        return this;
    }

    /** Sort used when the request has no sort parameter, e.g. {@code "lastName,asc", "firstName"}. */
    public SortSpec defaultSort(String... sort) {
        defaultSort = List.of(sort);
        return this;
    }

    public List<String> names() {
        return List.copyOf(properties.keySet());
    }

    /**
     * Parses {@code sort=name,desc&sort=other} (also the flat form Spring produces when it splits
     * on commas: {@code [name, desc, other]}). Direction defaults to asc.
     */
    public Sort toSort(List<String> sortParams) {
        List<String> params = sortParams == null || sortParams.isEmpty() ? defaultSort : sortParams;
        List<Sort.Order> orders = new ArrayList<>();
        for (String param : params) {
            for (String token : param.split(",")) {
                String value = token.trim();
                if (value.isEmpty()) {
                    continue;
                }
                boolean asc = value.equalsIgnoreCase("asc");
                if (asc || value.equalsIgnoreCase("desc")) {
                    if (orders.isEmpty()) {
                        // ASSUMPTION: A29
                        throw BadRequestException.field("sort", "Sort direction without a property");
                    }
                    Sort.Order last = orders.remove(orders.size() - 1);
                    orders.add(new Sort.Order(asc ? Sort.Direction.ASC : Sort.Direction.DESC, last.getProperty()));
                } else {
                    String target = properties.get(value);
                    if (target == null) {
                        // ASSUMPTION: A29
                        throw BadRequestException.field("sort",
                                "Unknown sort property '" + value + "'; allowed: " + String.join(", ", properties.keySet()));
                    }
                    orders.add(Sort.Order.asc(target));
                }
            }
        }
        return Sort.by(orders);
    }
}
