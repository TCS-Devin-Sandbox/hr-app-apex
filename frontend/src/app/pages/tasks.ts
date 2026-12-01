import { ChangeDetectionStrategy, Component, DestroyRef, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom, FieldError, Row } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { Filter, formatValue } from '../shared/models';
import { Report } from '../shared/report';
import { Action, allowed, taskActions } from './data/task-actions';

// APEX: f101 P21 My Tasks - Smart Filters, My Tasks cards and Claim/Approve/Reject,
// export/f101/readable/application/pages/p00021.yaml:80,918,1593,1717,1841.
// ASSUMPTION: A12, A34 (participant scope and supported filters from the contract).
@Component({
  selector: 'app-tasks',
  imports: [Report, RouterLink, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-actions">
      <label>Sort by <select [value]="sort()" (change)="sort.set($any($event.target).value)">
        <option value="">Due Date</option><option value="createdOn,desc">Create Date</option>
      </select></label>
    </div>
    <app-errors [errors]="errors()" />
    @if (notification()) { <p class="notification" role="status">{{ notification() }}</p> }
    <app-report endpoint="tasks" [cards]="card" [filters]="filters" [initialSort]="sort()" rowKey="taskId" />
    <ng-template #card let-row>
      <article class="data-card">
        <h2><a [routerLink]="['/tasks', row['taskId']]">{{ row['subject'] }}</a></h2>
        <p>{{ row['taskDefName'] }} · {{ row['initiator'] }}</p>
        <p><span class="status">{{ row['stateLabel'] }}</span> {{ row['priorityLabel'] }} {{ formatValue(row['dueOn'], 'SINCE') }}</p>
        <div class="actions">
          @for (action of rowActions(row); track action.key) {
            <button type="button" (click)="act(action, row['taskId'])" [disabled]="busy()">{{ action.label }}</button>
          }
        </div>
      </article>
    </ng-template>
  `,
})
export class Tasks {
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' },
    { key: 'dueFrom', label: 'Due From', type: 'datetime-local' }, { key: 'dueTo', label: 'Due To', type: 'datetime-local' },
    { key: 'type', label: 'Type' }, { key: 'category', label: 'Category' },
    { key: 'priority', label: 'Priority', choices: 'task-priorities' },
    { key: 'state', label: 'State', choices: 'task-states' }, { key: 'outcome', label: 'Outcome' },
    { key: 'initiator', label: 'Initiator' },
    { key: 'createdFrom', label: 'Initiated From', type: 'datetime-local' }, { key: 'createdTo', label: 'Initiated To', type: 'datetime-local' },
  ];
  readonly sort = signal('');
  readonly busy = signal(false);
  readonly notification = signal('');
  readonly errors = signal<FieldError[]>([]);
  readonly report = viewChild(Report);
  readonly formatValue = formatValue;
  private readonly listActions = taskActions.filter(action => ['CLAIM', 'APPROVE', 'REJECT'].includes(action.key));
  constructor(private api: ApiService, private destroyRef: DestroyRef) {}

  rowActions(row: Row) { return allowed(this.listActions, row); }

  act(action: Action, id: number) {
    this.busy.set(true);
    this.errors.set([]);
    this.notification.set('');
    this.api.call<{ message: string }>(action.endpoint, { path: { id } }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => { this.busy.set(false); this.notification.set(result.message); this.report()?.refresh(); },
      error: error => { this.busy.set(false); this.errors.set(errorsFrom(error)); },
    });
  }
}
