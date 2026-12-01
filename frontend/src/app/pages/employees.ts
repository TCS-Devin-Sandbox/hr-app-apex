import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../core/services/session.service';
import { Filter } from '../shared/models';
import { Report } from '../shared/report';
import { employeesColumns } from './data/apex-fields';

// APEX: f101 P2 Employees report and Create button, export/f101/readable/application/pages/p00002.yaml:41,818.
// APEX: f101 P2 Primary Report, export/f101/f101.sql:20391.
@Component({
  selector: 'app-employees',
  imports: [Report, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (session.profile()?.permissions?.['employees.edit']) {
      <div class="page-actions"><a class="button primary" routerLink="/employees/new">Create</a></div>
    }
    <app-report endpoint="employees" [columns]="columns" [filters]="filters" rowKey="employeeId" initialSort="employeeId,asc" />
  `,
})
export class Employees {
  readonly columns = employeesColumns;
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' },
    { key: 'departmentId', label: 'Department', choices: 'departments' },
    { key: 'jobId', label: 'Job', choices: 'jobs' },
    { key: 'managerId', label: 'Manager', choices: 'managers' },
    { key: 'firstName', label: 'First Name' }, { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email' }, { key: 'phoneNumber', label: 'Phone Number' },
    { key: 'hireDateFrom', label: 'Hire Date From', type: 'date' }, { key: 'hireDateTo', label: 'Hire Date To', type: 'date' },
    { key: 'salaryMin', label: 'Minimum Salary', type: 'number' }, { key: 'salaryMax', label: 'Maximum Salary', type: 'number' },
  ];
  constructor(readonly session: SessionService) {}
}
