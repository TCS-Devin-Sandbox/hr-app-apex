import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../core/services/session.service';
import { Filter } from '../shared/models';
import { Report } from '../shared/report';
import { requestColumns } from './data/apex-fields';

// APEX: f101 P15 Requests report, Create and Dialog Closed Refresh,
// export/f101/readable/application/pages/p00015.yaml:41,588,635; export/f101/f101.sql:26554.
@Component({
  selector: 'app-requests',
  imports: [Report, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (session.profile()?.permissions?.['requests.edit']) {
      <div class="page-actions"><a class="button primary" routerLink="/requests/new">Create</a></div>
    }
    <app-report endpoint="requests" [columns]="columns" [filters]="filters" rowKey="requestId" initialSort="requestId,desc" />
  `,
})
export class Requests {
  readonly columns = requestColumns;
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' }, { key: 'employeeId', label: 'Employee', choices: 'employees' },
    { key: 'status', label: 'Status', options: ['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected'] },
    { key: 'reason', label: 'Reason', choices: 'request-reasons' },
    { key: 'startDateFrom', label: 'Start Date From', type: 'date' }, { key: 'startDateTo', label: 'Start Date To', type: 'date' },
    { key: 'endDateFrom', label: 'End Date From', type: 'date' }, { key: 'endDateTo', label: 'End Date To', type: 'date' },
  ];
  constructor(readonly session: SessionService) {}
}
