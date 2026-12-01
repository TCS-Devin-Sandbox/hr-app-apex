package com.hrapp.common.paging;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.From;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.util.Collection;
import java.util.Locale;

/**
 * Null-tolerant building blocks for list filters: a null / blank / empty argument yields a
 * specification that matches everything, so filters can be chained without if-statements:
 *
 * <pre>
 * Specification&lt;Employee&gt; spec = Specs.&lt;Employee&gt;all()
 *         .and(Specs.eq("departmentId", departmentId))
 *         .and(Specs.contains(query.searchText(), "firstName", "lastName", "job.jobTitle"));
 * repository.findAll(spec, query.toPageable(SORT));
 * </pre>
 *
 * Property paths may cross the read-only associations with a dot ("department.departmentName");
 * those are left-joined so rows without the association stay in the result.
 */
public final class Specs {

    private Specs() {
    }

    public static <T> Specification<T> all() {
        return (root, query, cb) -> cb.conjunction();
    }

    public static <T> Specification<T> eq(String path, Object value) {
        return value == null ? all() : (root, query, cb) -> cb.equal(path(root, path), value);
    }

    public static <T> Specification<T> in(String path, Collection<?> values) {
        return values == null || values.isEmpty() ? all() : (root, query, cb) -> path(root, path).in(values);
    }

    /** Case-insensitive "contains" on one text property. */
    public static <T> Specification<T> like(String path, String text) {
        return contains(text, path);
    }

    /** Case-insensitive "contains" over any of the given properties (non-text properties are cast to text). */
    public static <T> Specification<T> contains(String text, String... paths) {
        if (text == null || text.isBlank() || paths.length == 0) {
            return all();
        }
        String pattern = "%" + escape(text.trim().toLowerCase(Locale.ROOT)) + "%";
        return (root, query, cb) -> {
            Predicate[] any = new Predicate[paths.length];
            for (int i = 0; i < paths.length; i++) {
                Path<Object> p = path(root, paths[i]);
                Expression<String> expr = String.class.equals(p.getJavaType())
                        ? p.as(String.class)
                        : ((org.hibernate.query.criteria.JpaExpression<Object>) p).cast(String.class);
                any[i] = cb.like(cb.lower(expr), pattern, '\\');
            }
            return cb.or(any);
        };
    }

    public static <T, V extends Comparable<? super V>> Specification<T> gte(String path, V value) {
        return value == null ? all() : (root, query, cb) -> cb.greaterThanOrEqualTo(Specs.<V>path(root, path), value);
    }

    public static <T, V extends Comparable<? super V>> Specification<T> lte(String path, V value) {
        return value == null ? all() : (root, query, cb) -> cb.lessThanOrEqualTo(Specs.<V>path(root, path), value);
    }

    public static <T, V extends Comparable<? super V>> Specification<T> between(String path, V from, V to) {
        return Specs.<T, V>gte(path, from).and(lte(path, to));
    }

    public static <T> Specification<T> isNull(String path) {
        return (root, query, cb) -> cb.isNull(path(root, path));
    }

    static String escape(String text) {
        return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    @SuppressWarnings("unchecked")
    private static <V> Path<V> path(Root<?> root, String dotted) {
        String[] parts = dotted.split("\\.");
        From<?, ?> from = root;
        for (int i = 0; i < parts.length - 1; i++) {
            String part = parts[i];
            From<?, ?> current = from;
            from = current.getJoins().stream()
                    .filter(j -> j.getAttribute().getName().equals(part) && j.getJoinType() == JoinType.LEFT)
                    .findFirst()
                    .map(j -> (From<?, ?>) j)
                    .orElseGet(() -> current.join(part, JoinType.LEFT));
        }
        return (Path<V>) from.get(parts[parts.length - 1]);
    }
}
