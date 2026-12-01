package com.hrapp.hr.location;

import com.hrapp.common.security.Role;
import com.hrapp.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class LocationIT extends AbstractIntegrationTest {

    private static Map<String, Object> body() {
        Map<String, Object> b = new HashMap<>();
        b.put("streetAddress", "1 Main St");
        b.put("city", "Pune");
        b.put("postalCode", "411001");
        b.put("countryId", "IN");
        b.put("stateProvince", "Maharashtra");
        b.put("latitude", 18.5204);
        b.put("longitude", 73.8567);
        return b;
    }

    private String version(int id) throws Exception {
        return objectMapper.readTree(mockMvc.perform(get("/api/locations/" + id).with(asEmployee()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("rowVersion").asText();
    }

    @Test
    void mapShowsOneRowPerDepartmentOfLocationsThatHaveOne() throws Exception {
        mockMvc.perform(get("/api/locations?size=100").with(asEmployee()))
                .andExpect(status().isOk())
                // 27 departments on 7 of the 23 locations
                .andExpect(jsonPath("$.totalElements").value(27))
                .andExpect(jsonPath("$.content[*].locationId", not(hasItem(1000))))
                .andExpect(jsonPath("$.content[0].locationId").value(1400))
                .andExpect(jsonPath("$.content[0].departmentName").value("IT"))
                .andExpect(jsonPath("$.content[0].tooltip").value("2014 Jabberwocky Rd, 26192, Southlake, Texas"))
                .andExpect(jsonPath("$.content[0].latitude").isNumber())
                .andExpect(jsonPath("$.content[0].longitude").isNumber())
                // duplicate points with the same location id
                .andExpect(jsonPath("$.content[?(@.locationId == 1700)]", hasSize(21)));
    }

    @Test
    void mapIsFilteredBySearchAndFacetsAndSorted() throws Exception {
        mockMvc.perform(get("/api/locations?search=wash&size=100").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(21))
                .andExpect(jsonPath("$.content[*].city", everyItem(is("Seattle"))));
        // the department name is a facet but not a search column
        mockMvc.perform(get("/api/locations?search=marketing").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/locations?departmentName=Marketing&departmentName=Sales&sort=city,desc")
                        .with(asEmployee()))
                .andExpect(jsonPath("$.content[*].city", contains("Toronto", "Oxford")))
                .andExpect(jsonPath("$.sort", contains("city,desc")));
        mockMvc.perform(get("/api/locations?countryId=GB&city=London").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].departmentName", contains("Human Resources")));
        mockMvc.perform(get("/api/locations?sort=latitude").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void facetCounts() throws Exception {
        mockMvc.perform(get("/api/locations/facets").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentName", hasSize(27)))
                .andExpect(jsonPath("$.city[0].value").value("Seattle"))
                .andExpect(jsonPath("$.city[0].count").value(21))
                .andExpect(jsonPath("$.countryId[0].value").value("US"))
                .andExpect(jsonPath("$.countryId[0].count").value(23));
        mockMvc.perform(get("/api/locations/facets?countryId=GB").with(asEmployee()))
                .andExpect(jsonPath("$.city[*].value", contains("London", "Oxford")))
                .andExpect(jsonPath("$.countryId", hasSize(4)));
    }

    /** DISCOVERY 5.3: locations are writable by every authenticated role, so no role gets 403. */
    @ParameterizedTest
    @EnumSource(Role.class)
    void everyRoleCreatesUpdatesAndDeletes(Role role) throws Exception {
        String created = mockMvc.perform(post("/api/locations").with(as(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(body())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.locationId").isNumber())
                .andExpect(jsonPath("$.countryName").value("India"))
                .andExpect(jsonPath("$.latitude").value(18.5204))
                .andReturn().getResponse().getContentAsString();
        // a location without department is readable but not on the map
        mockMvc.perform(get("/api/locations?search=pune").with(as(role)))
                .andExpect(jsonPath("$.totalElements").value(0));

        Map<String, Object> change = body();
        int id = objectMapper.readTree(created).get("locationId").asInt();
        change.put("stateProvince", "");
        change.put("countryId", null);
        change.put("rowVersion", objectMapper.readTree(created).get("rowVersion").asText());
        mockMvc.perform(put("/api/locations/{id}", id).with(as(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(change)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stateProvince").doesNotExist())
                .andExpect(jsonPath("$.countryName").doesNotExist());
        mockMvc.perform(put("/api/locations/{id}", id).with(as(role)).contentType(MediaType.APPLICATION_JSON)
                .content(json(change))).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/locations/{id}", id).param("rowVersion", version(id)).with(as(role)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/locations/{id}", id).with(as(role))).andExpect(status().isNotFound());
    }

    @Test
    void validationNotFoundConflictAndUnauthorized() throws Exception {
        Map<String, Object> invalid = body();
        invalid.put("city", null);
        invalid.put("postalCode", "x".repeat(13));
        mockMvc.perform(post("/api/locations").with(asAdmin()).contentType(MediaType.APPLICATION_JSON).content(json(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", hasItem("city")))
                .andExpect(jsonPath("$.errors[*].field", hasItem("postalCode")));
        Map<String, Object> unknownCountry = body();
        unknownCountry.put("countryId", "XX");
        mockMvc.perform(post("/api/locations").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(unknownCountry))).andExpect(status().isConflict());

        mockMvc.perform(get("/api/locations/999").with(asAdmin())).andExpect(status().isNotFound());
        mockMvc.perform(put("/api/locations/999").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body()))).andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/locations/999").with(asAdmin())).andExpect(status().isNotFound());

        // no checksum; location still used by departments
        mockMvc.perform(delete("/api/locations/1000").with(asAdmin())).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/locations/1700").param("rowVersion", version(1700)).with(asAdmin()))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/locations")).andExpect(status().isOk());
        mockMvc.perform(get("/api/locations/facets")).andExpect(status().isOk());
        mockMvc.perform(get("/api/locations/1700")).andExpect(status().isOk());
        mockMvc.perform(post("/api/locations").contentType(MediaType.APPLICATION_JSON).content(json(body())))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/locations/1700")).andExpect(status().isUnauthorized());
    }
}
