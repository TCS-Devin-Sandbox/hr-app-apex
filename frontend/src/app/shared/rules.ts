import { FormControl, FormRecord, ValidatorFn } from '@angular/forms';
import { Field, formatInputValue, parseNumericInput } from './models';
import { Row } from '../core/services/api.service';

// APEX: f101 P3 First Name and P16 Employee/date item required flags,
// export/f101/readable/application/pages/p00003.yaml:220 and export/f101/readable/application/pages/p00016.yaml:219.
// ASSUMPTION: A21 (APEX required-item runtime default).
export function requiredMessage(label: string) {
  return `${label} must have some value.`;
}

// APEX: f101 P3 Hire Date/Salary, P14 Latitude/Longitude, P16 Start/End Date and P22 Hire Date/Salary,
// export/f101/readable/application/pages/p00003.yaml:458,580; p00007.yaml:2144; p00014.yaml:488,545; p00016.yaml:282,344; p00022.yaml:508,615.
// ASSUMPTION: A40 (APEX Number Field and Date Picker runtime default validation messages).
export function numericMessage(label: string) {
  return `${label} must be numeric.`;
}

export function dateMessage(label: string, format?: string) {
  return `${label} does not match format ${format ?? 'YYYY-MM-DD'}.`;
}

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

function isDateTime(value: string) {
  return /^\d{4}-\d{2}-\d{2} (?:[01]\d|2[0-3]):[0-5]\d$/.test(value) && isIsoDate(value.slice(0, 10));
}

export function fieldValidator(field: Field): ValidatorFn {
  return ({ value }) => {
    if (value == null || (typeof value === 'string' && !value.trim())) {
      return field.required ? { required: requiredMessage(field.label) } : null;
    }
    if (field.kind === 'number' && !Number.isFinite(parseNumericInput(value, field.format))) {
      return { numeric: numericMessage(field.label) };
    }
    if ((field.kind === 'date' && !isIsoDate(String(value).trim())) ||
        (field.kind === 'datetime' && !isDateTime(String(value).trim()))) {
      return { date: dateMessage(field.label, field.format) };
    }
    return null;
  };
}

export function makeForm(fields: readonly Field[], record: Row = {}) {
  const form = new FormRecord<FormControl>({});
  for (const field of fields) {
    if (field.kind !== 'display') {
      const value = formatInputValue(record[field.key] ?? field.initial ?? null, field);
      form.addControl(field.key, new FormControl(value, fieldValidator(field)));
    }
  }
  return form;
}

export function formBody(form: FormRecord<FormControl>, fields: readonly Field[]) {
  return Object.fromEntries(fields.filter(field => field.kind !== 'display').map(field => {
    const value = form.controls[field.key].value;
    if (value === '' || value == null) return [field.key, null];
    if (field.kind === 'datetime') return [field.key, String(value).trim().replace(' ', 'T') || null];
    if (field.kind === 'number') return [field.key, parseNumericInput(value, field.format)];
    if (field.numberValue) return [field.key, Number(value)];
    if (field.kind === 'date' && typeof value === 'string') return [field.key, value.trim()];
    return [field.key, value];
  }));
}

// APEX: f101 P16 Save Only, Submit Request and Delete button conditions,
// export/f101/readable/application/pages/p00016.yaml:628,665,734,770,807.
// ASSUMPTION: A16 (delete on existing requests irrespective of status).
export function requestButtons(authenticated: boolean, record?: Row) {
  const editing = !record || (record['editable'] ?? (record['status'] === 'Draft')) === true;
  return { save: authenticated && editing, submit: authenticated && editing, delete: authenticated && !!record };
}
