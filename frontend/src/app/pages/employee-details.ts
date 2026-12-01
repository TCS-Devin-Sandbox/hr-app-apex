import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom, Row } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { read } from '../shared/read';
import { SimpleTable } from '../shared/simple-table';
import { employeeDepartmentColumns, employeeDetailColumns, jobHistoryColumns } from './data/apex-fields';

// APEX: f101 P5 Employee, Details, Job History, Department, Hierarchy and Navigate Up,
// export/f101/readable/application/pages/p00005.yaml:41,125,598,855,1275,1383.
// ASSUMPTION: A18.
@Component({
  selector: 'app-employee-details',
  imports: [SimpleTable, RouterLink, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errorsFrom(employee.error() || history.error() || department.error() || hierarchy.error())" />
    @if (employee.value(); as row) {
      <section class="panel block">
        <h2>{{ row['firstName'] }} {{ row['lastName'] }}</h2>
        @if (row['managerId']) {
          <a class="button" [routerLink]="['/employees', row['managerId']]">Navigate Up</a>
        }
        <app-simple-table title="Details" [rows]="[row]" [columns]="detailsColumns" />
      </section>
    }
    <div class="actions tabs" aria-label="Region Display Selector">
      @for (region of regions; track region) { <button type="button" [attr.aria-pressed]="tab() === region" (click)="tab.set(region)">{{ region }}</button> }
    </div>
    <section class="panel block">
      @if (tab() === 'Show All' || tab() === 'Job History') { <app-simple-table title="Job History" [rows]="history.value() ?? []" [columns]="historyColumns" /> }
      @if (tab() === 'Show All' || tab() === 'Department') {
        <app-simple-table title="Department" [rows]="department.value() ? [department.value()!] : []" [columns]="departmentColumns" />
      }
      @if (tab() === 'Show All' || tab() === 'Hierarchy') {
        <h2>Hierarchy</h2>
        <ol class="tree">
          @for (row of hierarchy.value() ?? []; track row['employeeId']) {
            <li><a [routerLink]="['/employees', row['employeeId']]">{{ row['employeeName'] }}</a> <span>{{ row['jobTitle'] }}</span></li>
          }
        </ol>
      }
    </section>
  `,
})
export class EmployeeDetails {
  readonly id = input.required<string>();
  readonly regions = ['Show All', 'Job History', 'Department', 'Hierarchy'];
  readonly tab = signal('Show All');
  readonly detailsColumns = employeeDetailColumns;
  readonly departmentColumns = employeeDepartmentColumns;
  readonly historyColumns = jobHistoryColumns;
  readonly errorsFrom = errorsFrom;
  readonly employee;
  readonly department;
  readonly history;
  readonly hierarchy;
  constructor(api: ApiService) {
    const param = () => ({ path: { id: this.id() } });
    this.employee = read<Row>(api, 'employee', param);
    this.department = read<Row>(api, 'employeeDepartment', param);
    this.history = read<Row[]>(api, 'employeeJobHistory', param);
    this.hierarchy = read<Row[]>(api, 'employeeHierarchy', param);
  }
}
