import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Choice, FieldError, Row } from '../core/services/api.service';
import { Field, formatInputValue, formatValue } from './models';

// APEX: f101 P3 Employee Form items, export/f101/readable/application/pages/p00003.yaml:131,458,580.
// APEX: f101 P16 Request Form items, export/f101/readable/application/pages/p00016.yaml:131,282,344.
// APEX: f101 P7 New Due Date picker, export/f101/readable/application/pages/p00007.yaml:2108–2147.
// ASSUMPTION: A21, A40 (APEX runtime required, numeric and date format validation messages).
@Component({
  selector: 'app-form-fields',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (field of fields(); track field.key) {
      @if (!field.existingOnly || record()[field.key] != null) {
        <div class="field">
          <label [attr.for]="prefix() + field.key">{{ field.label }} @if (field.required) { <span class="required" aria-hidden="true">*</span> }</label>
          @switch (field.kind) {
            @case ('display') {
              <output [id]="prefix() + field.key">{{ formatValue(record()[field.key] ?? field.initial, field.format) }}</output>
            }
            @case ('select') {
              <select [id]="prefix() + field.key" [formControl]="control(field)" [attr.aria-required]="field.required || null"
                [attr.aria-describedby]="prefix() + field.key + '-errors'">
                <option [ngValue]="null">{{ field.emptyLabel ?? '' }}</option>
                @if (unknownChoice(field); as current) {
                  <option [ngValue]="current">{{ current }}</option>
                }
                @for (choice of options()[field.key] ?? []; track choice.value) {
                  <option [ngValue]="field.numberValue ? +choice.value : choice.value">{{ choice.label }}</option>
                }
              </select>
            }
            @case ('textarea') {
              <textarea [id]="prefix() + field.key" [formControl]="control(field)" [attr.maxlength]="field.max ?? null"></textarea>
            }
            @case ('checkbox') {
              <input type="checkbox" [id]="prefix() + field.key" [formControl]="control(field)">
            }
            @case ('datetime') {
              <div class="actions">
                <input type="text" [id]="prefix() + field.key" [formControl]="control(field)"
                  [placeholder]="field.format ?? ''" [attr.aria-describedby]="prefix() + field.key + '-errors'">
                <input type="date" aria-label="Choose date" [value]="datePart(field)" (change)="pickDate(field, $event)">
                <select aria-label="Choose time" [disabled]="!datePart(field)" (change)="pickTime(field, $event)">
                  <option value="" [selected]="!fiveMinuteTimes.includes(timePart(field))">Choose time</option>
                  @for (time of fiveMinuteTimes; track time) {
                    <option [value]="time" [selected]="time === timePart(field)">{{ time }}</option>
                  }
                </select>
                <button type="button" (click)="control(field).setValue(null)">Clear</button>
              </div>
            }
            @default {
              <input [type]="inputType(field)" [id]="prefix() + field.key" [formControl]="control(field)"
                [attr.step]="inputType(field) === 'number' ? 'any' : null"
                [attr.inputmode]="inputMode(field)"
                [attr.placeholder]="field.kind === 'date' && field.format ? field.format : null"
                [attr.maxlength]="field.max ?? null"
                [attr.aria-required]="field.required || null" [attr.autocomplete]="field.kind === 'password' ? 'current-password' : null"
                [attr.aria-describedby]="prefix() + field.key + '-errors'"
                (blur)="formatOnBlur(field)">
            }
          }
          <div class="field-errors" [id]="prefix() + field.key + '-errors'">
            @for (message of clientErrors(field); track $index) {
              <span>{{ message }}</span>
            }
            @for (error of fieldErrors(field.key); track $index) { <span>{{ error.message }}</span> }
          </div>
        </div>
      }
    }
  `,
})
export class FormFields {
  readonly form = input.required<FormRecord<FormControl>>();
  readonly fields = input.required<readonly Field[]>();
  readonly record = input<Row>({});
  readonly options = input<Partial<Record<string, Choice[]>>>({});
  readonly errors = input<readonly FieldError[]>([]);
  readonly submitted = input(false);
  readonly prefix = input('field-');
  readonly formatValue = formatValue;
  readonly fiveMinuteTimes = Array.from({ length: 288 }, (_, index) =>
    `${String(Math.floor(index / 12)).padStart(2, '0')}:${String(index % 12 * 5).padStart(2, '0')}`);

  control(field: Field) { return this.form().controls[field.key]; }

  datePart(field: Field) { return String(this.control(field).value ?? '').trim().slice(0, 10); }
  timePart(field: Field) { return String(this.control(field).value ?? '').trim().slice(11, 16); }

  pickDate(field: Field, event: Event) {
    const date = (event.target as HTMLInputElement).value;
    this.control(field).setValue(date ? `${date} ${this.timePart(field) || '00:00'}` : null);
  }

  pickTime(field: Field, event: Event) {
    const time = (event.target as HTMLSelectElement).value;
    if (time) this.control(field).setValue(`${this.datePart(field)} ${time}`);
  }

  inputType(field: Field) {
    if ((field.kind === 'date' || field.kind === 'number') && field.format) return 'text';
    return field.kind;
  }

  inputMode(field: Field) {
    if (field.kind === 'number' && field.format) return 'decimal';
    if (field.kind === 'date' && field.format) return 'numeric';
    return null;
  }

  formatOnBlur(field: Field) {
    if (!field.format || (field.kind !== 'date' && field.kind !== 'number')) return;
    const ctrl = this.control(field);
    if (ctrl.invalid || ctrl.value == null || ctrl.value === '') return;
    const formatted = formatInputValue(ctrl.value, field);
    if (formatted !== ctrl.value) ctrl.setValue(formatted, { emitEvent: false });
  }

  clientErrors(field: Field): string[] {
    if (field.kind === 'display') return [];
    const ctrl = this.control(field);
    if (!this.submitted() && !ctrl.touched) return [];
    return (['required', 'numeric', 'date'] as const)
      .map(key => ctrl.getError(key))
      .filter((message): message is string => typeof message === 'string' && message.length > 0);
  }

  fieldErrors(key: string) { return this.errors().filter(error => error.field === key); }

  unknownChoice(field: Field) {
    const current = this.control(field).value;
    if (current == null || current === '' || (this.options()[field.key] ?? [])
      .some(option => String(option.value) === String(current))) return null;
    return current;
  }
}

// APEX: f101 P16 Process form and APEX error notification, export/f101/readable/application/pages/p00016.yaml:858.
@Component({
  selector: 'app-errors',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (errors().length) {
      <ul class="notification error" role="alert">
        @for (error of errors(); track $index) { <li>{{ error.message }}</li> }
      </ul>
    }
  `,
})
export class Errors {
  readonly errors = input<readonly FieldError[]>([]);
}
