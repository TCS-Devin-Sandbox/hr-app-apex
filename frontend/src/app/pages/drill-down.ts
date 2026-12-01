import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Report } from '../shared/report';
import { drillDownColumns } from './data/apex-fields';

// APEX: f101 P10 Employee Drill Down Interactive Report and P10_DEPARTMENT_ID/P10_JOB_ID,
// export/f101/readable/application/pages/p00010.yaml:41,625; export/f101/f101.sql:25549.
@Component({
  selector: 'app-drill-down',
  imports: [Report],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-report endpoint="drillDown" [columns]="columns" [filters]="filters" [extra]="scope()" rowKey="employeeId" />',
})
export class DrillDown {
  readonly columns = drillDownColumns;
  readonly filters = [{ key: 'search', label: 'Search' }];
  readonly departmentId = input<string>();
  readonly jobId = input<string>();
  readonly scope = computed(() => ({ departmentId: this.departmentId(), jobId: this.jobId() }));
}
