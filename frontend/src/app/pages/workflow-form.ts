import { ChangeDetectionStrategy, Component, computed, DestroyRef, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Endpoint, errorsFrom, FieldError, Row } from '../core/services/api.service';
import { Errors, FormFields } from '../shared/form-fields';
import { Field } from '../shared/models';
import { read } from '../shared/read';
import { formBody, makeForm } from '../shared/rules';
import { SimpleTable } from '../shared/simple-table';
import { Action, allowed } from './data/task-actions';

type WorkflowDetail = { workflow: Row; activities: (Row & { activityId: number })[]; variables: Row[]; parameters: Row[]; history: Row[] };

const operations: readonly Action[] = [
  { key: 'SUSPEND', label: 'Suspend', endpoint: 'suspend' }, { key: 'RESUME', label: 'Resume', endpoint: 'resume' },
  { key: 'TERMINATE', label: 'Terminate', endpoint: 'terminate' }, { key: 'RETRY', label: 'Retry', endpoint: 'retry' },
];

// APEX: f101 P19 Subject, Activities, Activity Audit, Variables, Parameters,
// History and workflow processes, export/f101/readable/application/pages/p00019.yaml:43,209,540,686,884,999,2081,2117,2143,2169,2195.
// ASSUMPTION: A12, A24, A35 (target audit and ordered activity list).
@Component({
  selector: 'app-workflow-form',
  imports: [Errors, SimpleTable, RouterLink, ReactiveFormsModule, FormFields],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errorsFrom(detail.error() || audit.error())" /><app-errors [errors]="errors()" />
    @if (notification()) { <p class="notification" role="status">{{ notification() }}</p> }
    @if (detail.value(); as data) {
      <section class="panel block">
        <h2>{{ data.workflow['title'] }}</h2>
        <p>{{ data.workflow['workflowDefName'] }} {{ data.workflow['workflowVersion'] }} · {{ data.workflow['stateLabel'] }}</p>
        @if (data.workflow['requestId']) { <a [routerLink]="['/requests', data.workflow['requestId']]">Request Form</a> }
        <div class="actions">
          @for (action of actions(); track action.key) {
            <button type="button" (click)="pending.set(action)" [disabled]="busy()">{{ action.label }}</button>
          }
        </div>
        @if (pending(); as action) {
          <div class="actions"><button type="button" (click)="pending.set(undefined)">Cancel</button>
            <button type="button" class="primary" (click)="run(action.endpoint)" [disabled]="busy()">{{ action.label }}</button>
          </div>
        }
      </section>
      <section class="panel block">
        <h2>Activities</h2>
        <ol>
          @for (row of data.activities; track row['activityId']) {
            <li><button type="button" class="text-button" (click)="activity.set(row['activityId'])">{{ row['name'] }}</button>
              <span class="status">{{ row['badgeText'] ?? row['state'] }}</span> {{ row['errorMessage'] }}
            </li>
          }
        </ol>
        @if (activity() != null) {
          <app-simple-table title="Activity Audit" [rows]="audit.value() ?? []" [columns]="auditColumns" />
          <button type="button" (click)="activity.set(undefined)">Cancel</button>
        }
      </section>
      <section class="panel block">
        <app-simple-table title="Variables" [rows]="data.variables" [columns]="variableColumns" />
        @if (canUpdate()) {
          <div class="actions">
            @for (row of data.variables; track row['staticId']) {
              <button type="button" (click)="edit(row)">Edit {{ row['label'] }}</button>
            }
          </div>
        }
        @if (variable(); as row) {
          <form [formGroup]="form()" (ngSubmit)="saveVariable()">
            <p>Variable · {{ row['label'] }}</p>
            <app-form-fields [fields]="variableFields" [form]="form()" [errors]="errors()" />
            <div class="actions">
              <button type="button" (click)="variable.set(undefined)">Cancel</button>
              <button type="submit" class="primary" [disabled]="busy() || form().pristine">Apply Changes</button>
            </div>
          </form>
        }
        <app-simple-table title="Parameters" [rows]="data.parameters" [columns]="variableColumns" />
      </section>
      <section class="panel block"><app-simple-table title="History" [rows]="data.history" [columns]="auditColumns" /></section>
    }
  `,
})
export class WorkflowForm {
  readonly id = input.required<string>();
  readonly detail;
  readonly audit;
  readonly actions;
  readonly canUpdate;
  readonly errorsFrom = errorsFrom;
  readonly activity = signal<number | undefined>(undefined);
  readonly pending = signal<Action | undefined>(undefined);
  readonly variable = signal<Row | undefined>(undefined);
  readonly busy = signal(false);
  readonly errors = signal<FieldError[]>([]);
  readonly notification = signal('');
  readonly variableFields: readonly Field[] = [{ key: 'value', label: 'New Value', kind: 'textarea', max: 4000 }];
  readonly form = signal(makeForm(this.variableFields));
  readonly variableColumns = [{ key: 'label', label: 'Label' }, { key: 'value', label: 'Display Value' }];
  readonly auditColumns = [
    { key: 'createdBy', label: 'Created By' }, { key: 'createdOn', label: 'Created On', format: 'SINCE' },
    { key: 'action', label: 'Action' }, { key: 'displayMsg', label: 'Display Msg' },
  ];
  constructor(private api: ApiService, private destroyRef: DestroyRef) {
    this.detail = read<WorkflowDetail>(api, 'workflow', () => ({ path: { id: this.id() } }));
    this.audit = read<Row[]>(api, 'activityAudit', () => {
      const activityId = this.activity();
      return activityId == null ? undefined : { path: { id: this.id(), activityId } };
    });
    this.actions = computed(() => allowed(operations, this.detail.value()?.workflow));
    this.canUpdate = computed(() => (this.detail.value()?.workflow['allowedOperations'] as string[] | undefined)?.includes('UPDATE_VARIABLE'));
  }
  edit(row: Row) {
    this.errors.set([]);
    this.variable.set(row);
    this.form.set(makeForm(this.variableFields, row));
  }
  saveVariable() {
    if (!this.canUpdate() || !this.variable() || this.form().pristine) return;
    this.run('updateVariable', { id: this.id(), staticId: String(this.variable()?.['staticId']) }, formBody(this.form(), this.variableFields));
  }
  run(endpoint: Endpoint, path: Record<string, string> = { id: this.id() }, body?: Row) {
    if (this.busy()) return;
    this.busy.set(true);
    this.errors.set([]);
    this.notification.set('');
    this.api.call<{ message: string }>(endpoint, { path, body }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        this.busy.set(false); this.pending.set(undefined); this.variable.set(undefined);
        this.notification.set(result.message); this.detail.reload(); this.audit.reload();
      },
      error: error => { this.busy.set(false); this.errors.set(errorsFrom(error)); },
    });
  }
}
