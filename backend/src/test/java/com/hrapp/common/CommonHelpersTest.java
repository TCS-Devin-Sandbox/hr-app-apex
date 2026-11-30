package com.hrapp.common;

import com.hrapp.common.error.BadRequestException;
import com.hrapp.common.error.ConflictException;
import com.hrapp.common.paging.PageQuery;
import com.hrapp.common.paging.PageResponse;
import com.hrapp.common.paging.SortSpec;
import com.hrapp.common.security.Role;
import com.hrapp.common.util.RowVersion;
import com.hrapp.domain.RequestStatus;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CommonHelpersTest {

    private static final SortSpec SORT = SortSpec.of("id", "lastName").map("dept", "department.departmentName")
            .defaultSort("lastName,desc", "id");

    @Test
    void sortSpecParsesBothParameterForms() {
        assertThat(SORT.toSort(List.of("lastName,desc", "dept")))
                .isEqualTo(Sort.by(Sort.Order.desc("lastName"), Sort.Order.asc("department.departmentName")));
        assertThat(SORT.toSort(List.of("lastName", "DESC", "id", "asc")))
                .isEqualTo(Sort.by(Sort.Order.desc("lastName"), Sort.Order.asc("id")));
        assertThat(SORT.toSort(null)).isEqualTo(Sort.by(Sort.Order.desc("lastName"), Sort.Order.asc("id")));
        assertThat(SortSpec.of("id").toSort(List.of())).isEqualTo(Sort.unsorted());
        assertThat(SORT.names()).containsExactly("id", "lastName", "dept");
    }

    @Test
    void sortSpecRejectsUnknownPropertiesAndDanglingDirections() {
        assertThatThrownBy(() -> SORT.toSort(List.of("salary; drop table employees")))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> SORT.toSort(List.of("desc"))).isInstanceOf(BadRequestException.class);
    }

    @Test
    void pageQueryDefaultsAndLimits() {
        Pageable pageable = new PageQuery().toPageable(SORT);
        assertThat(pageable.getPageNumber()).isZero();
        assertThat(pageable.getPageSize()).isEqualTo(PageQuery.DEFAULT_SIZE);
        assertThat(new PageQuery(3, 10, null, "  king ").offset()).isEqualTo(30);
        assertThat(new PageQuery(3, 10, null, "  king ").searchText()).isEqualTo("king");
        assertThat(new PageQuery(null, null, null, "  ").searchText()).isNull();
        assertThatThrownBy(() -> new PageQuery(-1, 10, null, null).toPageable(SORT)).isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> new PageQuery(0, 0, null, null).toPageable(SORT)).isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> new PageQuery(0, PageQuery.MAX_SIZE + 1, null, null).toPageable(SORT))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void pageResponseForHandWrittenQueries() {
        PageResponse<String> page = PageResponse.of(List.of("a", "b"), 1, 2, 5, List.of("name,asc"));
        assertThat(page.totalPages()).isEqualTo(3);
        assertThat(page.content()).containsExactly("a", "b");
        assertThat(PageResponse.of(List.of(), 0, 20, 0, null).totalPages()).isZero();
    }

    @Test
    void rowVersionDetectsChanges() {
        String v = RowVersion.of(100, "King", new BigDecimal("24000.00"), null);
        assertThat(v).isEqualTo(RowVersion.of(100, "King", new BigDecimal("24000"), null)).hasSize(64);
        assertThat(v).isNotEqualTo(RowVersion.of(100, "King", new BigDecimal("24000.01"), null));
        assertThat(RowVersion.of("ab", "c")).isNotEqualTo(RowVersion.of("a", "bc"));
        assertThat(RowVersion.of((Object) null)).isNotEqualTo(RowVersion.of(""));
        RowVersion.check(v, v);
        assertThatThrownBy(() -> RowVersion.check("stale", v)).isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> RowVersion.check(null, v)).isInstanceOf(ConflictException.class);
    }

    @Test
    void rolesAreOrdered() {
        assertThat(Role.ADMIN.includes(Role.MANAGER)).isTrue();
        assertThat(Role.ADMIN.includes(Role.EMPLOYEE)).isTrue();
        assertThat(Role.MANAGER.includes(Role.EMPLOYEE)).isTrue();
        assertThat(Role.MANAGER.includes(Role.ADMIN)).isFalse();
        assertThat(Role.EMPLOYEE.includes(Role.MANAGER)).isFalse();
        assertThat(Role.MANAGER.authority()).isEqualTo("ROLE_MANAGER");
    }

    @Test
    void requestStatusKeepsTheLegacySpelling() {
        assertThat(RequestStatus.UNDER_REVIEW.dbValue()).isEqualTo("Under Review");
        assertThat(RequestStatus.fromDbValue("Approved")).contains(RequestStatus.APPROVED);
        assertThat(RequestStatus.fromDbValue("approved")).isEmpty();
        assertThat(RequestStatus.fromDbValue(null)).isEmpty();
    }
}
