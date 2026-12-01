import { ChangeDetectionStrategy, Component, computed, DestroyRef, input, OnChanges, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService, Choice, Endpoint, errorsFrom, FieldError, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Field } from './models';
import { formBody, makeForm, requestButtons } from './rules';
import { Errors, FormFields } from './form-fields';

export type FormDefinition = {
  fields: readonly Field[];
  get: Endpoint;
  create: Endpoint;
  update: Endpoint;
  delete: Endpoint;
  list: string;
  confirm: string;
  success?: string;
  request?: boolean;
};

// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:976.
// APEX: f101 P13 Process form Department Form, export/f101/readable/application/pages/p00013.yaml:554.
// APEX: f101 P14 Process form Location Form, export/f101/readable/application/pages/p00014.yaml:784.
// APEX: f101 P16 Process form, export/f101/readable/application/pages/p00016.yaml:858.
// ASSUMPTION: A16, A21, A27, A33.
@Component({
  selector: 'app-record-form',
  imports: [FormFields, Errors, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel record-panel">
      <app-errors [errors]="errors()" />
      @if (loading()) {
        <p role="status">Loading…</p>
      } @else if (!id() || record()) {
        <form [formGroup]="form()" (ngSubmit)="save(false)">
          <fieldset [disabled]="(!buttons().save && !buttons().submit) || busy()">
            <app-form-fields [fields]="definition().fields" [record]="record() ?? {}" [form]="form()"
              [options]="loves()" [errors]="errors()" [submitted]="submitted()" />
          </fieldset>
          <div class="actions form-actions">
            <a class="button" [routerLink]="definition().list">Cancel</a>
            @if (buttons().delete) { <button type="button" class="danger" (click)="remove()" [disabled]="busy()">Delete</button> }
            @if (buttons().save) { <button type="submit" [class.primary]="!buttons().submit" [disabled]="busy()">
              {{ definition().request ? 'Save Only' : id() ? 'Apply Changes' : 'Create' }}
            </button> }
            @if (buttons().submit) { <button type="button" class="primary" (click)="save(true)" [disabled]="busy()">Submit Request</button> }
          </div>
        </form>
      }
    </section>
  `,
})
export class RecordForm implements OnChanges {
  readonly definition = input.required<FormDefinition>();
  readonly id = input<string>();
  readonly saved = output<Row>();
  readonly record = signal<Row | undefined>(undefined);
  readonly errors = signal<FieldError[]>([]);
  readonly busy = signal(false);
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly form = signal(makeForm([]));
  readonly loves = signal<Record<string, Choice[]>>({});
  readonly buttons = computed(() => {
    const authenticated = this.session.has('EMPLOYEE');
    return this.definition().request ? requestButtons(authenticated, this.record()) :
      { save: authenticated, submit: false, delete: authenticated && !!this.record() };
  });
  private load?: Subscription;

  constructor(private api: ApiService, private session: SessionService, private router: Router, private destroyRef: DestroyRef) {}

  ngOnChanges() {
    this.load?.unsubscribe();
    this.record.set(undefined);
    this.errors.set([]);
    this.submitted.set(false);
    this.form.set(makeForm(this.definition().fields));
    const id = this.id();
    this.loading.set(!!id);
    if (id) {
      this.load = this.api.call<Row>(this.definition().get, { path: { id } })
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: row => {
            this.record.set(row);
            this.form.set(makeForm(this.definition().fields, row));
            this.loading.set(false);
          },
          error: error => { this.errors.set(errorsFrom(error)); this.loading.set(false); },
        });
    }
    if (!this.session.user()) return;
    for (const field of this.definition().fields) {
      if (!field.lov) continue;
      this.api.call<Choice[]>('lov', { path: { name: field.lov } })
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: choices => this.loves.update(all => ({ ...all, [field.key]: choices })),
          error: error => this.errors.set(errorsFrom(error)),
        });
    }
  }

  save(submit: boolean) {
    if (this.busy() || !(submit ? this.buttons().submit : this.buttons().save)) return;
    this.submitted.set(true);
    this.errors.set([]);
    const form = this.form();
    if (form.invalid) return;
    const def = this.definition();
    const id = this.id();
    const body = formBody(form, def.fields);
    if (id) body['rowVersion'] = this.record()?.['rowVersion'];
    this.busy.set(true);
    this.api.call<Row>(id ? def.update : def.create, {
      path: id ? { id } : undefined, query: def.request ? { submit } : undefined, body,
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: row => {
        this.busy.set(false);
        this.saved.emit(row);
        if (def.request && submit) {
          const requestId = String(row['requestId']);
          if (id === requestId) {
            this.record.set(row);
            this.form.set(makeForm(def.fields, row));
          } else {
            void this.router.navigate(['/requests', requestId]);
          }
        } else {
          void this.router.navigateByUrl(def.list, { state: { notification: def.success } });
        }
      },
      error: error => { this.errors.set(errorsFrom(error)); this.busy.set(false); },
    });
  }

  remove() {
    const id = this.id();
    const def = this.definition();
    if (!id || this.busy() || !this.buttons().delete || !window.confirm(def.confirm)) return;
    this.busy.set(true);
    this.errors.set([]);
    const rowVersion = String(this.record()?.['rowVersion']);
    this.api.call(def.delete, { path: { id }, query: { rowVersion } })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => { this.busy.set(false); void this.router.navigateByUrl(def.list); },
        error: error => { this.errors.set(errorsFrom(error)); this.busy.set(false); },
      });
  }
}
