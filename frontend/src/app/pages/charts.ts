import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { ApiService, errorsFrom, Row } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { formatValue } from '../shared/models';
import { read } from '../shared/read';
import { Point, Series } from '../shared/series';

const money = (value: unknown) => formatValue(value, 'FML999G999G999G999G990D00');

// APEX: f101 P9 Charts, export/f101/readable/application/pages/p00009.yaml:84,195,359,561.
// ASSUMPTION: A35 (accessible HTML series).
@Component({
  selector: 'app-charts',
  imports: [Series, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errors()" />
    <div class="chart-grid">
      <app-series title="Percentage of Employees by Job Title" [points]="counts()" />
      <app-series title="Average Salary by Job Title" [points]="averages()" />
      <app-series title="Salary Range for Each Job" [points]="ranges()" />
      <app-series title="Minimum and Maximum Salary for Each Job Title" [points]="minMax()" />
    </div>
  `,
})
export class Charts {
  readonly counts;
  readonly averages;
  readonly ranges;
  readonly minMax;
  readonly errors;
  constructor(api: ApiService) {
    const jobs = read<Row[]>(api, 'chartJobs');
    const average = read<Row[]>(api, 'chartAverage');
    const range = read<Row[]>(api, 'chartRange');
    this.counts = computed<Point[]>(() => {
      const rows = jobs.value() ?? [];
      const total = rows.reduce((sum, row) => sum + Number(row['employeeCount']), 0);
      return rows.map(row => ({
        label: String(row['jobTitle']), value: Number(row['employeeCount']),
        detail: new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 }).format(total ? Number(row['employeeCount']) / total : 0),
      }));
    });
    this.averages = computed<Point[]>(() => (average.value() ?? []).map(row =>
      ({ label: String(row['jobTitle']), value: Number(row['averageSalary']), detail: money(row['averageSalary']) })));
    this.ranges = computed<Point[]>(() => (range.value() ?? []).map(row => ({
      label: String(row['jobTitle']), value: Number(row['maxSalary']) - Number(row['minSalary']),
      detail: `${money(row['minSalary'])} – ${money(row['maxSalary'])}`,
    })));
    this.minMax = computed<Point[]>(() => (range.value() ?? []).flatMap(row => [
      { label: `${row['jobTitle']} · Minimum`, value: Number(row['minSalary']), detail: money(row['minSalary']) },
      { label: `${row['jobTitle']} · Maximum`, value: Number(row['maxSalary']), detail: money(row['maxSalary']) },
    ]));
    this.errors = computed(() => [jobs, average, range].flatMap(resource => errorsFrom(resource.error())));
  }
}
