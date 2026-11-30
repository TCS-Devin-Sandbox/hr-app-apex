package com.hrapp.hr.support;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Faceted search of pages 6 and 11: checkbox-group facets over the distinct values of a column of
 * the region query. A facet is an API parameter name mapped to a column of the select list.
 */
public final class Facets {

    /** One entry of a facet: the value and the number of rows that have it. */
    public record FacetValue(String value, long count) {
    }

    private final Map<String, String> columns = new LinkedHashMap<>();

    private Facets() {
    }

    public static Facets of() {
        return new Facets();
    }

    public Facets facet(String apiName, String column) {
        columns.put(apiName, column);
        return this;
    }

    /**
     * {@code and column in (:name)} for every facet with a selection, except {@code skip}.
     * Values of one facet are OR-ed, facets are AND-ed, as in APEX.
     */
    public String where(Map<String, List<String>> selected, String skip, MapSqlParameterSource params) {
        StringBuilder sql = new StringBuilder();
        columns.forEach((name, column) -> {
            List<String> values = selected.get(name);
            if (values != null && !values.isEmpty() && !name.equals(skip)) {
                sql.append(" and ").append(column).append(" in (:").append(name).append(")");
                params.addValue(name, values);
            }
        });
        return sql.toString();
    }

    /**
     * Entries of every facet with their counts ("compute counts", zero-count entries hidden, no
     * null entry, sorted by top counts): the count of a facet applies the search and the other
     * facets, not its own selection.
     *
     * @param select   region query without facet filters; {@code searchWhere} is appended to it
     */
    public Map<String, List<FacetValue>> counts(NamedParameterJdbcTemplate jdbc, String select, String searchWhere,
            MapSqlParameterSource searchParams, Map<String, List<String>> selected) {
        Map<String, List<FacetValue>> result = new LinkedHashMap<>();
        columns.forEach((name, column) -> {
            MapSqlParameterSource params = new MapSqlParameterSource(searchParams.getValues());
            String sql = "select " + column + " as value, count(*) as cnt from (" + select + ") q where " + column
                    + " is not null" + searchWhere + where(selected, name, params)
                    + " group by " + column + " order by cnt desc, value asc";
            result.put(name, new ArrayList<>(jdbc.query(sql, params,
                    (rs, i) -> new FacetValue(rs.getString("value"), rs.getLong("cnt")))));
        });
        return result;
    }

    /** {@code and (lower(col1) like :search or ...)}; empty when there is no search text. */
    public static String search(String text, MapSqlParameterSource params, String... searchColumns) {
        if (text == null || text.isBlank()) {
            return "";
        }
        String escaped = text.trim().toLowerCase(java.util.Locale.ROOT)
                .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        params.addValue("search", "%" + escaped + "%");
        List<String> parts = new ArrayList<>();
        for (String column : searchColumns) {
            parts.add("lower(" + column + "::text) like :search escape '\\'");
        }
        return " and (" + String.join(" or ", parts) + ")";
    }
}
