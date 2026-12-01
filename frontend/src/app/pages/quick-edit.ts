import { ChangeDetectionStrategy, Component, computed, DestroyRef, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormRecord } from '@angular/forms';
import { ApiService, Choice, errorsFrom, FieldError, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { FormFields, Errors } from '../shared/form-fields';
import { formBody, makeForm } from '../shared/rules';
import { Report } from '../shared/report';
import { gridColumns, gridFields } from './data/apex-fields';

type Draft = { key: string; row?: Row; form: FormRecord<FormControl> };

// APEX: f101 P22 Quick Edit grid, Add/Update/Delete guard and automatic DML,
// export/f101/readable/application/pages/p00022.yaml:79,122,135,214,839.
// ASSUMPTION: A19, A20 (Phase 1 requiredness), A21, A36 (batch editor).
@Component({
  selector: 'app-quick-edit',
  imports: [Report, FormFields, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (editable()) {
      <div class="page-actions actions">
        <button type="button" (click)="stage()" [disabled]="busy()">Add Row</button>
        <button type="button" (click)="save()" class="primary" [disabled]="busy() || (!drafts().length && !deleted().length)">Save</button>
        @if (deleted().length) { <button type="button" (click)="deleted.set([])" [disabled]="busy()">Undo Delete ({{ deleted().length }})</button> }
      </div>
    }
    <app-errors [errors]="errors()" />
    <app-report endpoint="employees" [columns]="columns" [filters]="filters" [actions]="editable() ? actions : null" rowKey="employeeId" />
    <ng-template #actions let-row>
      <div class="actions">
        <button type="button" (click)="stage(row)" [disabled]="busy() || isDeleted(row)">Edit</button>
        <button type="button" (click)="markDeleted(row)" [disabled]="busy() || isDeleted(row)">Delete</button>
      </div>
    </ng-template>
    @if (drafts().length) {
      <section class="panel block">
        @for (draft of drafts(); track draft.key) {
          <fieldset [disabled]="busy()">
            <legend>{{ draft.row ? draft.row['employeeId'] : 'New Row' }}</legend>
            <app-form-fields [form]="draft.form" [fields]="fields" [submitted]="submitted()"
              [options]="choices()" [errors]="rowErrors(draft)" [prefix]="draft.key + '-'" />
            <button type="button" (click)="cancel(draft)">Cancel</button>
          </fieldset>
        }
      </section>
    }
  `,
})
export class QuickEdit {
  readonly columns = gridColumns;
  readonly fields = gridFields;
  readonly filters = [{ key: 'search', label: 'Search' }, { key: 'departmentId', label: 'Department', choices: 'departments' }];
  readonly report = viewChild(Report);
  readonly drafts = signal<Draft[]>([]);
  readonly deleted = signal<Row[]>([]);
  readonly errors = signal<FieldError[]>([]);
  readonly choices = signal<Record<string, Choice[]>>({});
  readonly busy = signal(false);
  readonly submitted = signal(false);
  readonly editable = computed(() => this.session.has('EMPLOYEE'));
  private counter = 0;
  constructor(private api: ApiService, private session: SessionService, private destroyRef: DestroyRef) {}

  stage(row?: Row) {
    if (!this.editable() || (row && this.drafts().some(draft => draft.row?.['employeeId'] === row['employeeId']))) return;
    this.drafts.update(drafts => [...drafts, { key: `grid-${++this.counter}`, row, form: makeForm(gridFields, row) }]);
    if (Object.keys(this.choices()).length) return;
    for (const field of this.fields) {
      if (!field.lov) continue;
      this.api.call<Choice[]>('lov', { path: { name: field.lov } }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: values => this.choices.update(choices => ({ ...choices, [field.key]: values })),
        error: error => this.errors.set(errorsFrom(error)),
      });
    }
  }

  cancel(draft: Draft) { this.drafts.update(drafts => drafts.filter(entry => entry !== draft)); }
  isDeleted(row: Row) { return this.deleted().some(entry => entry['employeeId'] === row['employeeId']); }
  markDeleted(row: Row) {
    this.drafts.update(drafts => drafts.filter(draft => draft.row?.['employeeId'] !== row['employeeId']));
    this.deleted.update(deleted => [...deleted, row]);
  }

  rowErrors(draft: Draft) {
    const kind = draft.row ? 'updated' : 'created';
    const index = this.drafts().filter(item => !!item.row === !!draft.row).indexOf(draft);
    const prefix = `${kind}[${index}].`;
    return this.errors().filter(error => error.field?.startsWith(prefix))
      .map(error => ({ ...error, field: error.field?.slice(prefix.length) ?? null }));
  }

  save() {
    if (!this.editable() || this.busy()) return;
    this.submitted.set(true);
    this.errors.set([]);
    if (this.drafts().some(draft => draft.form.invalid)) return;
    const identifiers = (row: Row) => ({ employeeId: row['employeeId'], rowVersion: row['rowVersion'] });
    const created = this.drafts().filter(draft => !draft.row).map(draft => formBody(draft.form, this.fields));
    const updated = this.drafts().filter(draft => draft.row).map(draft => ({ ...formBody(draft.form, this.fields), ...identifiers(draft.row!) }));
    const deleted = this.deleted().map(identifiers);
    this.busy.set(true);
    this.api.call('batchEmployees', { body: { created, updated, deleted } }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.busy.set(false); this.submitted.set(false); this.drafts.set([]); this.deleted.set([]); this.report()?.refresh();
      },
      error: error => { this.errors.set(errorsFrom(error)); this.busy.set(false); },
    });
  }
}
