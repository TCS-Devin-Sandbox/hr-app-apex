package com.hrapp.hr.department;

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

class DepartmentIT extends AbstractIntegrationTest {

    private static Map<String, Object> body(String name, Integer managerId, Integer locationId) {
        Map<String, Object> b = new HashMap<>();
        b.put("departmentName", name);
        b.put("managerId", managerId);
        b.put("locationId", locationId);
        return b;
    }

    private String version(int id) throws Exception {
        return objectMapper.readTree(mockMvc.perform(get("/api/departments/" + id).with(asEmployee()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("rowVersion").asText();
    }

    @Test
    void cardsAreOrderedByDepartmentNameWithTheCardTexts() throws Exception {
        mockMvc.perform(get("/api/departments?size=5").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(27))
                .andExpect(jsonPath("$.sort", contains("departmentName,asc")))
                .andExpect(jsonPath("$.content[0].departmentId").value(110))
                .andExpect(jsonPath("$.content[0].title").value("Accounting"))
                .andExpect(jsonPath("$.content[0].subtitle").value("Seattle, Washington"))
                .andExpect(jsonPath("$.content[0].body").value("2004 Charade Rd, 98199"))
                .andExpect(jsonPath("$.content[0].secondaryBody").value("US, Americas"))
                .andExpect(jsonPath("$.content[1].departmentName").value("Administration"));
        mockMvc.perform(get("/api/departments?sort=stateProvince,desc&sort=departmentId").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sort", contains("stateProvince,desc", "departmentId,asc")));
        mockMvc.perform(get("/api/departments?sort=managerId").with(asEmployee())).andExpect(status().isBadRequest());
    }

    @Test
    void cardsAreFilteredBySearchAndFacets() throws Exception {
        mockMvc.perform(get("/api/departments?search=oxf").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].departmentName", contains("Sales")));
        mockMvc.perform(get("/api/departments?city=Seattle&size=100").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(21))
                .andExpect(jsonPath("$.content[*].city", everyItem(is("Seattle"))));
        // values of one facet are OR-ed, facets are AND-ed
        mockMvc.perform(get("/api/departments?city=London&city=Munich&regionName=Europe").with(asEmployee()))
                .andExpect(jsonPath("$.content[*].city", contains("London", "Munich")));
        mockMvc.perform(get("/api/departments?city=London&countryId=US").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void facetCountsIgnoreTheOwnSelectionAndAreSortedByCount() throws Exception {
        mockMvc.perform(get("/api/departments/facets").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city[0].value").value("Seattle"))
                .andExpect(jsonPath("$.city[0].count").value(21))
                .andExpect(jsonPath("$.city", hasSize(7)))
                .andExpect(jsonPath("$.countryId[0].value").value("US"))
                .andExpect(jsonPath("$.regionName[*].value", hasItem("Europe")));
        mockMvc.perform(get("/api/departments/facets?city=London").with(asEmployee()))
                .andExpect(jsonPath("$.city", hasSize(7)))
                .andExpect(jsonPath("$.countryId[*].value", contains("GB")))
                .andExpect(jsonPath("$.countryId[0].count").value(1));
        mockMvc.perform(get("/api/departments/facets?search=oxf").with(asEmployee()))
                .andExpect(jsonPath("$.city[*].value", contains("Oxford")));
    }

    @Test
    void departmentsWithoutLocationAreMissingFromTheCardsButReadable() throws Exception {
        jdbc.update("update departments set location_id = null where department_id = 60");
        mockMvc.perform(get("/api/departments?size=100").with(asEmployee()))
                .andExpect(jsonPath("$.totalElements").value(26))
                .andExpect(jsonPath("$.content[*].departmentId", not(hasItem(60))));
        mockMvc.perform(get("/api/departments/60").with(asEmployee()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentName").value("IT"))
                .andExpect(jsonPath("$.managerName").value("Alexander James"))
                .andExpect(jsonPath("$.locationId").doesNotExist());
    }

    /** DISCOVERY 5.3: departments are writable by every authenticated role, so no role gets 403. */
    @ParameterizedTest
    @EnumSource(Role.class)
    void everyRoleCreatesUpdatesAndDeletes(Role role) throws Exception {
        String created = mockMvc.perform(post("/api/departments").with(as(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(body(" Research ", 103, 1700))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.departmentId").isNumber())
                .andExpect(jsonPath("$.departmentName").value(" Research "))
                .andExpect(jsonPath("$.managerName").value("Alexander James"))
                .andReturn().getResponse().getContentAsString();
        Map<String, Object> change = body("Research", null, null);
        int id = objectMapper.readTree(created).get("departmentId").asInt();
        change.put("rowVersion", objectMapper.readTree(created).get("rowVersion").asText());
        mockMvc.perform(put("/api/departments/{id}", id).with(as(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(change)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentName").value("Research"))
                .andExpect(jsonPath("$.managerId").doesNotExist());
        // the stale checksum of the insert no longer deletes
        mockMvc.perform(delete("/api/departments/{id}", id).param("rowVersion", (String) change.get("rowVersion"))
                .with(as(role))).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/departments/{id}", id).param("rowVersion", version(id)).with(as(role)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/departments/{id}", id).with(as(role))).andExpect(status().isNotFound());
    }

    @Test
    void validationNotFoundConflictAndUnauthorized() throws Exception {
        mockMvc.perform(post("/api/departments").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(body("", null, null))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("departmentName"));
        mockMvc.perform(post("/api/departments").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body("x".repeat(31), null, null)))).andExpect(status().isBadRequest());
        // unknown manager / location: foreign key
        mockMvc.perform(post("/api/departments").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body("Research", 999, null)))).andExpect(status().isConflict());
        mockMvc.perform(post("/api/departments").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body("Research", null, 9999)))).andExpect(status().isConflict());

        mockMvc.perform(get("/api/departments/999").with(asAdmin())).andExpect(status().isNotFound());
        mockMvc.perform(put("/api/departments/999").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body("Research", null, null)))).andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/departments/999").with(asAdmin())).andExpect(status().isNotFound());

        // update without checksum, delete of a department that still has employees
        mockMvc.perform(put("/api/departments/60").with(asAdmin()).contentType(MediaType.APPLICATION_JSON)
                .content(json(body("IT", 103, 1400)))).andExpect(status().isConflict());
        mockMvc.perform(delete("/api/departments/60").param("rowVersion", version(60)).with(asAdmin()))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/departments")).andExpect(status().isOk());
        mockMvc.perform(get("/api/departments/facets")).andExpect(status().isOk());
        mockMvc.perform(get("/api/departments/60")).andExpect(status().isOk());
        mockMvc.perform(post("/api/departments").contentType(MediaType.APPLICATION_JSON)
                .content(json(body("Research", null, null)))).andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/departments/60")).andExpect(status().isUnauthorized());
    }
}
