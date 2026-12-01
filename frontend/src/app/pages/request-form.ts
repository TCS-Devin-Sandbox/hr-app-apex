import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom, Page, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Errors } from '../shared/form-fields';
import { read } from '../shared/read';
import { FormDefinition, RecordForm } from '../shared/record-form';
import { SimpleTable } from '../shared/simple-table';
import { requestFields } from './data/apex-fields';
import { allowed, taskActions } from './data/task-actions';

// APEX: f101 P16 Request Form, Save Only, Submit Request and Request Workflow,
// export/f101/readable/application/pages/p00016.yaml:41,598,635,746,858,897.
// APEX: f101 Workflow Admin Audit, export/f101/readable/application/shared_components/workflows.yaml:450.
// ASSUMPTION: A12, A16, A17, A33, A34, A41 (related approval capabilities come from participant-scoped tasks; Transition History headings are proposed).
@Component({
  selector: 'app-request-form',
  imports: [RecordForm, SimpleTable, Errors, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-record-form [definition]="definition" [id]="id()" (saved)="refreshAudit()" />
    @if (id() && session.user()) {
      @if (actionRows().length) {
        <section class="panel block">
          <h2>Tasks</h2>
          @for (entry of actionRows(); track entry.task['taskId']) {
            <div class="actions">
              @for (action of entry.actions; track action.key) {
                <a class="button" [routerLink]="['/tasks', entry.task['taskId']]" [queryParams]="{ action: action.key }">{{ action.label }}</a>
              }
            </div>
          }
        </section>
      }
      <section class="panel block">
        <app-errors [errors]="errorsFrom(history.error() || tasks.error())" />
        <app-simple-table title="Transition History" [rows]="history.value() ?? []" [columns]="historyColumns" />
      </section>
    }
  `,
})
export class RequestForm {
  readonly id = input<string>();
  readonly definition: FormDefinition = {
    fields: requestFields, get: 'request', create: 'createRequest', update: 'saveRequest',
    // ASSUMPTION: A38 (English default for the APEX DELETE_MSG substitution).
    delete: 'deleteRequest', list: '/requests', confirm: 'Would you like to perform this delete action?', request: true,
  };
  // ASSUMPTION: A41 (P16 has no Transition History region in export/; headings map to GET /api/requests/{id}/history fields).
  readonly historyColumns = [
    { key: 'fromStatus', label: 'From' }, { key: 'toStatus', label: 'To' },
    { key: 'event', label: 'Event' }, { key: 'actor', label: 'Actor' },
    { key: 'changedOn', label: 'Changed On', format: 'YYYY-MM-DD HH24:MI:SS' }, { key: 'comment', label: 'Comment' },
  ];
  private readonly revision = signal(0);
  private readonly hasRequest = computed(() => !!this.id() && !!this.session.user());
  readonly history;
  readonly tasks;
  readonly actionRows;
  readonly errorsFrom = errorsFrom;
  constructor(api: ApiService, readonly session: SessionService) {
    this.history = read<Row[]>(api, 'requestHistory', () => {
      this.revision();
      return this.hasRequest() ? { path: { id: this.id()! } } : undefined;
    });
    this.tasks = read<Page>(api, 'tasks', () => {
      this.revision();
      return this.hasRequest() ? { query: { requestId: this.id(), size: 100 } } : undefined;
    });
    this.actionRows = computed(() => (this.tasks.value()?.content ?? [])
      .map(task => ({ task, actions: allowed(taskActions, task) })).filter(entry => entry.actions.length));
  }

  refreshAudit() { this.revision.update(value => value + 1); }
}
