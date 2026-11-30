package com.hrapp.dashboard;

import com.hrapp.common.error.BadRequestException;
import com.hrapp.dashboard.DashboardDtos.SalaryGrowthPoint;
import com.hrapp.dashboard.DashboardDtos.SalaryGrowthSeries;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

class DashboardServiceTest {

    private static SalaryGrowthPoint point(int year) {
        return new SalaryGrowthPoint(year, null, BigDecimal.ZERO);
    }

    @Test
    void salaryGrowthSeriesKeepTheLegacyOrderFinanceItPurchasingShippingSales() {
        Map<Integer, String> names = new LinkedHashMap<>();
        Map<Integer, List<SalaryGrowthPoint>> points = new LinkedHashMap<>();
        // rows arrive ordered by year, department name
        for (int id : new int[] {30, 50, 60, 80, 100}) {
            names.put(id, "D" + id);
            points.put(id, List.of(point(2020), point(2021)));
        }
        assertThat(DashboardService.groupSeries(names, points)).extracting(SalaryGrowthSeries::departmentId)
                .containsExactly(100, 60, 30, 50, 80);
    }

    @Test
    void salaryGrowthOmitsADepartmentThatDoesNotExist() {
        Map<Integer, String> names = Map.of(60, "IT");
        Map<Integer, List<SalaryGrowthPoint>> points = Map.of(60, List.of(point(2020)));
        List<SalaryGrowthSeries> series = DashboardService.groupSeries(names, points);
        assertThat(series).hasSize(1);
        assertThat(series.get(0).departmentName()).isEqualTo("IT");
        assertThat(series.get(0).points()).containsExactly(point(2020));
    }

    @Test
    void calendarRejectsEndBeforeStartWithoutQuerying() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        CalendarService service = new CalendarService(jdbc);
        assertThatThrownBy(() -> service.events(LocalDate.of(2024, 3, 2), LocalDate.of(2024, 3, 1)))
                .isInstanceOf(BadRequestException.class)
                .satisfies(e -> assertThat(((BadRequestException) e).getFieldErrors().get(0).field()).isEqualTo("end"));
        verifyNoInteractions(jdbc);
    }
}
