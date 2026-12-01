import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Choice, Endpoint, errorsFrom, FieldError, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Errors, FormFields } from '../shared/form-fields';
import { Field } from '../shared/models';
import { read } from '../shared/read';
import { formBody, makeForm } from '../shared/rules';
import { SimpleTable } from '../shared/simple-table';
import { Action, allowed, taskActions } from './data/task-actions';

type TaskDetail = { task: Row; parameters: Row[]; updatableParameters: { staticId: string; label: string; value: string }[] };
type TaskResponse = { message: string; task: Row };

// APEX: f101 P7 Subject, Overview, Details, Comments, History and task operations,
// export/f101/readable/application/pages/p00007.yaml:37,197,532,1108,1650,2739,3480,4047,4090.
// ASSUMPTION: A12, A17, A22, A23, A34. Capabilities and messages are supplied by the participant-scoped API.
@Component({
  selector: 'app-task-details',
  imports: [RouterLink, SimpleTable, FormFields, Errors, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errorsFrom(detail.error() || comments.error() || history.error())" />
    <app-errors [errors]="errors()" />
    @if (notification()) { <p class="notification" role="status">{{ notification() }}</p> }
    @if (detail.value(); as detail) {
      <section class="panel block">
        <h2>{{ detail.task['subject'] }}</h2>
        @if (detail.task['requestId']) { <a [routerLink]="['/requests', detail.task['requestId']]">Request Form</a> }
        <div class="actions">
          @for (action of actions(); track action.key) {
            <button type="button" (click)="choose(action)" [disabled]="busy()">{{ action.label }}</button>
          }
        </div>
        <app-simple-table title="Overview" [rows]="[detail.task]" [columns]="overview" />
        <app-simple-table title="Details" [rows]="detail.parameters" [columns]="parameters" />
      </section>
      @if (selected(); as action) {
        <section class="panel block">
          <h2>{{ action.label }}</h2>
          <form [formGroup]="form()" (ngSubmit)="execute(action)">
            <app-form-fields [fields]="action.fields ?? []" [form]="form()" [errors]="errors()" [options]="options()" />
            <div class="actions">
              <button type="button" (click)="selected.set(undefined)">Cancel</button>
              <button type="submit" class="primary" [disabled]="busy()">{{ action.key === 'UPDATE_PARAMETER' ? 'Apply Changes' : action.label }}</button>
            </div>
          </form>
        </section>
      }
      <section class="panel block">
        <app-simple-table title="Comments" [rows]="comments.value() ?? []" [columns]="commentColumns" />
        @if (canComment()) {
          <form [formGroup]="comment" (ngSubmit)="addComment()">
            <app-form-fields [form]="comment" [fields]="commentFields" [errors]="errors()" prefix="comment-" />
            <button type="submit" [disabled]="busy()">Add Comment</button>
          </form>
        }
      </section>
      @if (session.has('MANAGER')) {
        <section class="panel block"><app-simple-table title="History" [rows]="history.value() ?? []" [columns]="historyColumns" /></section>
      }
    }
  `,
})
export class TaskDetails {
  readonly id = input.required<string>();
  readonly action = input<string>();
  readonly detail;
  readonly comments;
  readonly history;
  readonly actions;
  readonly canComment;
  readonly errorsFrom = errorsFrom;
  readonly errors = signal<FieldError[]>([]);
  readonly busy = signal(false);
  readonly notification = signal('');
  readonly selected = signal<Action | undefined>(undefined);
  readonly options = signal<Record<string, Choice[]>>({});
  readonly form = signal(makeForm([]));
  readonly commentFields: readonly Field[] = [{ key: 'text', label: 'Comment', kind: 'textarea', max: 2000 }];
  readonly comment = makeForm(this.commentFields);
  readonly overview = [
    { key: 'taskType', label: 'Category' }, { key: 'createdOn', label: 'Initiated', format: 'SINCE' },
    { key: 'initiator', label: 'Initiator' }, { key: 'actualOwner', label: 'Owner' },
    { key: 'priorityLabel', label: 'Priority' }, { key: 'dueOn', label: 'Due', format: 'SINCE' }, { key: 'outcome', label: 'Outcome' },
  ];
  readonly parameters = [{ key: 'label', label: 'Param Label' }, { key: 'value', label: 'Param Value' }];
  readonly commentColumns = [
    { key: 'createdBy', label: 'User Name' }, { key: 'text', label: 'Comment Text' }, { key: 'createdOn', label: 'Comment Date', format: 'SINCE' },
  ];
  readonly historyColumns = [
    { key: 'eventTimestamp', label: 'Event Timestamp', format: 'SINCE' }, { key: 'eventCreator', label: 'Event Creator' },
    { key: 'displayMsg', label: 'Display Msg' },
  ];
  private opened = '';

  constructor(private api: ApiService, readonly session: SessionService, private destroyRef: DestroyRef) {
    const params = () => this.id() ? { path: { id: this.id() } } : undefined;
    this.detail = read<TaskDetail>(api, 'task', params);
    this.comments = read<Row[]>(api, 'comments', () => this.detail.value() ? params() : undefined);
    this.history = read<Row[]>(api, 'taskHistory', () => this.detail.value() && session.has('MANAGER') ? params() : undefined);
    this.actions = computed(() => allowed(taskActions, this.detail.value()?.task));
    this.canComment = computed(() => session.has('MANAGER') && (this.detail.value()?.task['allowedOperations'] as string[] | undefined)?.includes('COMMENT'));
    effect(() => {
      const action = this.actions().find(candidate => candidate.key === this.action());
      const key = `${this.id()}-${this.action()}`;
      if (action && this.opened !== key) {
        this.opened = key;
        this.prepare(action);
      }
    });
  }

  choose(action: Action) {
    if (!action.fields?.length && action.key !== 'CANCEL') this.execute(action);
    else this.prepare(action);
  }

  prepare(action: Action) {
    this.selected.set(action);
    const task = this.detail.value()?.task;
    const initial = action.key === 'SET_PRIORITY' ? { priority: task?.['priority'] } :
      action.key === 'SET_DUE_DATE' ? { dueOn: task?.['dueOn'] } : {};
    this.form.set(makeForm(action.fields ?? [], initial));
    this.errors.set([]);
    this.options.set({});
    if (action.key === 'UPDATE_PARAMETER') {
      this.options.set({ parameter: (this.detail.value()?.updatableParameters ?? []).map(p => ({ label: p.label, value: p.staticId })) });
    }
    if (action.key === 'DELEGATE') {
      const field = action.fields![0].key;
      this.api.call<{ display: string; value: string }[]>('delegates', { path: { id: this.id() } })
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: choices => { if (this.selected() === action) this.options.set({ [field]: choices.map(item => ({ label: item.display, value: item.value })) }); },
          error: error => this.errors.set(errorsFrom(error)),
        });
    }
    for (const field of action.fields ?? []) {
      if (!field.lov) continue;
      this.api.call<Choice[]>('lov', { path: { name: field.lov } }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: choices => { if (this.selected() === action) this.options.set({ [field.key]: choices }); },
        error: error => this.errors.set(errorsFrom(error)),
      });
    }
  }

  execute(action: Action) {
    if (!this.actions().includes(action) || this.busy()) return;
    if (action.fields && this.form().invalid) {
      this.form().markAllAsTouched();
      return;
    }
    const body = action.fields ? formBody(this.form(), action.fields) : undefined;
    const requiredKey = action.key === 'UPDATE_PARAMETER' ? 'newValue' : 'newPotentialOwner';
    if (action.validationMessage && !String(body?.[requiredKey] ?? '').trim()) {
      this.errors.set([{ field: requiredKey, message: action.validationMessage }]); return;
    }
    this.send(action.endpoint, body);
  }

  addComment() {
    if (!this.canComment() || this.busy()) return;
    this.send('addComment', formBody(this.comment, this.commentFields));
  }

  private send(endpoint: Endpoint, body?: Row) {
    this.busy.set(true);
    this.errors.set([]);
    this.notification.set('');
    this.api.call<TaskResponse>(endpoint, { path: { id: this.id() }, body }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        this.busy.set(false);
        this.selected.set(undefined);
        this.notification.set(result?.message ?? '');
        this.comment.reset();
        this.detail.reload();
        this.comments.reload();
        this.history.reload();
      },
      error: error => { this.busy.set(false); this.errors.set(errorsFrom(error)); },
    });
  }
}
