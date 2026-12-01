package com.hrapp.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Table {@code countries}. Standard HR, read-only in the application. */
@Entity
@Table(name = "countries")
public class Country {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "country_id", length = 2)
    private String countryId;

    @Column(name = "country_name", length = 60)
    private String countryName;

    @Column(name = "region_id")
    private Integer regionId;

    /** Read-only association for joins, sorting and filtering; write through {@code region_id} field. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id", insertable = false, updatable = false)
    private Region region;

    public String getCountryId() {
        return countryId;
    }

    public void setCountryId(String countryId) {
        this.countryId = countryId;
    }

    public String getCountryName() {
        return countryName;
    }

    public void setCountryName(String countryName) {
        this.countryName = countryName;
    }

    public Integer getRegionId() {
        return regionId;
    }

    public void setRegionId(Integer regionId) {
        this.regionId = regionId;
    }

    public Region getRegion() {
        return region;
    }
}
