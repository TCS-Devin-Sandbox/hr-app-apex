import { FormControl, FormRecord, ValidatorFn } from '@angular/forms';
import { Field } from './models';
import { Row } from '../core/services/api.service';

// APEX: f101 P3 First Name and P16 Employee/date item required flags,
// export/f101/readable/application/pages/p00003.yaml:220 and export/f101/readable/application/pages/p00016.yaml:219.
// ASSUMPTION: A21 (APEX required-item runtime default).
export function requiredMessage(label: string) {
  return `${label} must have some value.`;
}

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export function fieldValidator(field: Field): ValidatorFn {
  return ({ value }) => {
    if (value == null || (typeof value === 'string' && !value.trim())) {
      return field.required ? { required: requiredMessage(field.label) } : null;
    }
    if (field.kind === 'number' && !Number.isFinite(Number(value))) return { numeric: true };
    if (field.kind === 'date' && !isIsoDate(String(value))) return { date: true };
    return null;
  };
}

export function makeForm(fields: readonly Field[], record: Row = {}) {
  const form = new FormRecord<FormControl>({});
  for (const field of fields) {
    if (field.kind !== 'display') {
      const value = record[field.key] ?? field.initial ?? null;
      form.addControl(field.key, new FormControl(value, fieldValidator(field)));
    }
  }
  return form;
}

export function formBody(form: FormRecord<FormControl>, fields: readonly Field[]) {
  return Object.fromEntries(fields.filter(field => field.kind !== 'display').map(field => {
    const value = form.controls[field.key].value;
    if (value === '' || value == null) return [field.key, null];
    return [field.key, field.kind === 'number' || field.numberValue ? Number(value) : value];
  }));
}

// APEX: f101 P16 Save Only, Submit Request and Delete button conditions,
// export/f101/readable/application/pages/p00016.yaml:628,665,734,770,807.
// ASSUMPTION: A16 (delete on existing requests irrespective of status).
export function requestButtons(authenticated: boolean, record?: Row) {
  const editing = !record || (record['editable'] ?? (record['status'] === 'Draft')) === true;
  return { save: authenticated && editing, submit: authenticated && editing, delete: authenticated && !!record };
}
