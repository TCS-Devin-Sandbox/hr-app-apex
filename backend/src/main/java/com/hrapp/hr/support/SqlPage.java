package com.hrapp.hr.support;

import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Paging of a native query (the joined page queries of the export): counts the rows of
 * {@code select} and reads one page of it, ordered by the whitelisted columns of a {@link SortSpec}
 * (API name mapped to a column of the select list) followed by a tie-breaker.
 */
public final class SqlPage {

    private SqlPage() {
    }

    public static <T> PageResponse<T> fetch(NamedParameterJdbcTemplate jdbc, String select, MapSqlParameterSource params,
            PageQuery query, SortSpec sortSpec, String tieBreaker, RowMapper<T> mapper) {
        int page = query.pageIndex();
        int size = query.pageSize();
        Sort sort = query.toSort(sortSpec);

        Map<String, String> apiNames = new HashMap<>();
        for (String name : sortSpec.names()) {
            apiNames.put(sortSpec.toSort(List.of(name)).iterator().next().getProperty(), name);
        }
        List<String> orderBy = new ArrayList<>();
        List<String> described = new ArrayList<>();
        for (Sort.Order order : sort) {
            String direction = order.isAscending() ? "asc" : "desc";
            // the column comes from the SortSpec whitelist, never from the request
            orderBy.add(order.getProperty() + " " + direction);
            described.add(apiNames.getOrDefault(order.getProperty(), order.getProperty()) + "," + direction);
        }
        orderBy.add(tieBreaker);

        Long total = jdbc.queryForObject("select count(*) from (" + select + ") q", params, Long.class);
        MapSqlParameterSource pageParams = new MapSqlParameterSource(params.getValues())
                .addValue("_limit", size).addValue("_offset", query.offset());
        List<T> rows = jdbc.query("select * from (" + select + ") q order by " + String.join(", ", orderBy)
                + " limit :_limit offset :_offset", pageParams, mapper);
        return PageResponse.of(rows, page, size, total == null ? 0 : total, described);
    }
}
