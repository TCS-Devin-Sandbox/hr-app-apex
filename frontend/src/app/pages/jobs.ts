import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Report } from '../shared/report';
import { currentEmployeeColumns, jobColumns, pastEmployeeColumns } from './data/apex-fields';

// APEX: f101 P8 master Job Titles and detail Current/Past Employees grids,
// export/f101/readable/application/pages/p00008.yaml:81,621,1109.
// ASSUMPTION: A5 (proposed columns of JOB_DETAILS_VIEW).
@Component({
  selector: 'app-jobs',
  imports: [Report],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-report endpoint="jobs" [columns]="columns" [filters]="filters" [actions]="selectJob" rowKey="jobId" />
    <ng-template #selectJob let-row>
      <button type="button" (click)="select(row['jobId'])" [attr.aria-pressed]="selected() === row['jobId']">Employees</button>
    </ng-template>
    @if (selected()) {
      <h2>Current Employees</h2>
      <app-report endpoint="currentEmployees" [columns]="current" [filters]="filters" [path]="path()" rowKey="employeeId" />
      <h2>Past Employees</h2>
      <app-report endpoint="pastEmployees" [columns]="past" [filters]="filters" [path]="path()" rowKey="employeeId" />
    }
  `,
})
export class Jobs {
  readonly columns = jobColumns;
  readonly current = currentEmployeeColumns;
  readonly past = pastEmployeeColumns;
  readonly filters = [{ key: 'search', label: 'Search' }];
  readonly selected = signal('');
  readonly path = computed(() => ({ id: this.selected() }));
  select(jobId: string) { this.selected.set(jobId); }
}
