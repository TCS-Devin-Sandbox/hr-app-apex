import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom, Row } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { formatValue } from '../shared/models';
import { read } from '../shared/read';
import { Point, Series } from '../shared/series';

type Growth = { departmentName: string; points: { year: number; cumulativeSalary: number }[] };
const money = (value: unknown) => formatValue(value, 'FML999G999G999G999G990D00');

// APEX: f101 P1 Home KPI Cards and chart regions, export/f101/readable/application/pages/p00001.yaml:41,158,678,797,910,1073.
// ASSUMPTION: A35 (accessible HTML chart rendering).
@Component({
  selector: 'app-home',
  imports: [RouterLink, Series, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errors()" />
    <div class="card-grid">
      @for (card of kpis.value() ?? []; track card['title']) {
        <article class="data-card metric">
          @if (card['link']) { <a [routerLink]="card['link']">{{ card['title'] }}</a> }
          @else { <span>{{ card['title'] }}</span> }
          <strong>{{ card['value'] }}</strong>
        </article>
      }
    </div>
    <div class="chart-grid">
      <app-series title="Employees Distribution by Department" [points]="departmentPoints()" />
      <app-series title="Salary Growth Over the Years by Department" [points]="growthPoints()" />
      <app-series title="Employees Distribution by Job Title" [points]="jobPoints()" />
      <app-series title="Salary Distribution by Department" [points]="salaryPoints()" />
      <app-series title="Employees by Hire Date" [points]="hirePoints()" />
    </div>
  `,
})
export class Home {
  readonly kpis;
  readonly departmentPoints;
  readonly jobPoints;
  readonly hirePoints;
  readonly growthPoints;
  readonly salaryPoints;
  readonly errors;
  constructor(api: ApiService) {
    this.kpis = read<{ title: string; value: string; link: string | null }[]>(api, 'kpis');
    const departments = read<Row[]>(api, 'departmentDistribution');
    const jobs = read<Row[]>(api, 'jobDistribution');
    const hire = read<Row[]>(api, 'hireYear');
    const growth = read<Growth[]>(api, 'salaryGrowth');
    const salaries = read<Row[]>(api, 'salaryDistribution');
    this.departmentPoints = computed<Point[]>(() => (departments.value() ?? []).map(row =>
      ({ label: String(row['departmentName'] ?? ''), value: Number(row['totalEmployees']), query: { departmentId: Number(row['departmentId']) } })));
    this.jobPoints = computed<Point[]>(() => (jobs.value() ?? []).map(row =>
      ({ label: String(row['jobTitle']), value: Number(row['totalEmployees']), query: { jobId: String(row['jobId']) } })));
    this.hirePoints = computed<Point[]>(() => (hire.value() ?? []).map(row => ({ label: String(row['year']), value: Number(row['totalEmployees']) })));
    this.growthPoints = computed<Point[]>(() => (growth.value() ?? []).flatMap(row => row.points.map(point =>
      ({ label: `${row.departmentName} · ${point.year}`, value: point.cumulativeSalary, detail: money(point.cumulativeSalary) }))));
    this.salaryPoints = computed<Point[]>(() => (salaries.value() ?? []).map(row => ({
      label: String(row['departmentName'] ?? ''), value: Number(row['medianSalary']),
      detail: `${money(row['minSalary'])} – ${money(row['maxSalary'])} · Median ${money(row['medianSalary'])} · Average ${money(row['averageSalary'])}`,
    })));
    this.errors = computed(() => [this.kpis, departments, jobs, hire, growth, salaries].flatMap(resource => errorsFrom(resource.error())));
  }
}
