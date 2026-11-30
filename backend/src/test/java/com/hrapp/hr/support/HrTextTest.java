package com.hrapp.hr.support;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class HrTextTest {

    @Test
    void emptyStringIsNullLikeOracle() {
        assertThat(HrText.emptyToNull("")).isNull();
        assertThat(HrText.emptyToNull(null)).isNull();
        assertThat(HrText.emptyToNull(" a ")).isEqualTo(" a ");
        assertThat(HrText.trimToNull(" a ")).isEqualTo("a");
        assertThat(HrText.trimToNull("   ")).isNull();
    }

    @Test
    void fullNameConcatenatesLikeOracle() {
        assertThat(HrText.fullName("Steven", "King")).isEqualTo("Steven King");
        assertThat(HrText.fullName(null, "King")).isEqualTo(" King");
    }

    @Test
    void searchEscapesLikeWildcards() {
        MapSqlParameterSource params = new MapSqlParameterSource();
        assertThat(Facets.search("  ", params, "city")).isEmpty();
        String sql = Facets.search(" 50%_A ", params, "city", "country_id");
        assertThat(sql).contains("lower(city::text) like :search").contains(" or lower(country_id::text)");
        assertThat(params.getValue("search")).isEqualTo("%50\\%\\_a%");
    }

    @Test
    void facetWhereSkipsEmptySelectionsAndTheFacetBeingCounted() {
        Facets facets = Facets.of().facet("city", "city").facet("countryId", "country_id");
        Map<String, List<String>> selected = Map.of("city", List.of("Seattle", "Oxford"), "countryId", List.of());
        MapSqlParameterSource params = new MapSqlParameterSource();
        assertThat(facets.where(selected, null, params)).isEqualTo(" and city in (:city)");
        assertThat(params.getValue("city")).isEqualTo(List.of("Seattle", "Oxford"));
        assertThat(facets.where(selected, "city", new MapSqlParameterSource())).isEmpty();
    }
}
