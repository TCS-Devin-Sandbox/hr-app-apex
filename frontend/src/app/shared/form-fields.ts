import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Choice, FieldError, Row } from '../core/services/api.service';
import { Field, formatValue } from './models';

// APEX: f101 P3 Employee Form items, export/f101/readable/application/pages/p00003.yaml:131.
// APEX: f101 P16 Request Form items, export/f101/readable/application/pages/p00016.yaml:131.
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
            @default {
              <input [type]="field.kind" [id]="prefix() + field.key" [formControl]="control(field)"
                [attr.step]="field.kind === 'number' ? 'any' : null" [attr.maxlength]="field.max ?? null"
                [attr.aria-required]="field.required || null" [attr.autocomplete]="field.kind === 'password' ? 'current-password' : null"
                [attr.aria-describedby]="prefix() + field.key + '-errors'">
            }
          }
          <div class="field-errors" [id]="prefix() + field.key + '-errors'">
            @if (field.kind !== 'display' && (submitted() || control(field).touched) && control(field).getError('required'); as message) {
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

  control(field: Field) { return this.form().controls[field.key]; }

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
