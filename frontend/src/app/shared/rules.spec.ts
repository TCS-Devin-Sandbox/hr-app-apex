import { FormControl } from '@angular/forms';
import { allowed, taskActions } from '../pages/data/task-actions';
import { employeeFields, gridFields, requestFields } from '../pages/data/apex-fields';
import { parseNumericInput } from './models';
import { dateMessage, fieldValidator, formBody, isIsoDate, makeForm, numericMessage, requestButtons } from './rules';

// APEX: f101 P3 First Name/Hire Date/Salary and P22 optional grid First Name,
// export/f101/readable/application/pages/p00003.yaml:184,220,458,580 and export/f101/readable/application/pages/p00022.yaml:284.
// APEX: f101 P16 buttons and P7 capabilities,
// export/f101/readable/application/pages/p00016.yaml:282,344,628,665 and export/f101/readable/application/pages/p00007.yaml:3480.
// ASSUMPTION: A21, A40.
describe('Exported form rules', () => {
  it('applies P3 requiredness while preserving optional First Name in P22', () => {
    const field = employeeFields.find(candidate => candidate.key === 'firstName')!;
    expect(fieldValidator(field)(new FormControl(' '))).toEqual({ required: 'First Name must have some value.' });
    const grid = gridFields.find(candidate => candidate.key === 'firstName')!;
    expect(fieldValidator(grid)(new FormControl(''))).toBeNull();
  });

  it('accepts valid ISO leap days and rejects invalid calendar dates with the A40 format message', () => {
    expect(isIsoDate('2024-02-29')).toBeTrue();
    expect(isIsoDate('2025-02-29')).toBeFalse();
    expect(isIsoDate('02/28/2024')).toBeFalse();
    const hireDate = employeeFields.find(candidate => candidate.key === 'hireDate')!;
    expect(fieldValidator(hireDate)(new FormControl('12/21/2026'))).toEqual({
      date: dateMessage('Hire Date', 'YYYY-MM-DD'),
    });
    expect(fieldValidator(hireDate)(new FormControl('2026-12-21'))).toBeNull();
  });

  it('validates numeric controls with A40 messages, formats FML masks, and serialises numbers', () => {
    const salary = employeeFields.find(candidate => candidate.key === 'salary')!;
    const dept = employeeFields.find(candidate => candidate.key === 'departmentId')!;
    expect(fieldValidator(salary)(new FormControl('abc'))).toEqual({ numeric: numericMessage('Salary') });
    expect(fieldValidator(salary)(new FormControl('$5,200.00'))).toBeNull();
    expect(parseNumericInput('-$1,250.25', salary.format)).toBe(-1250.25);
    expect(Number.isNaN(parseNumericInput('12,34', salary.format))).toBeTrue();
    expect(Number.isNaN(parseNumericInput('$', salary.format))).toBeTrue();

    const fields = [salary, dept] as const;
    const form = makeForm(fields, { salary: 4200.5, departmentId: '20' });
    expect(form.controls['salary'].value).toBe('$4,200.50');
    expect(formBody(form, fields)).toEqual({ salary: 4200.5, departmentId: 20 });
  });

  it('initializes P16 request date fields in YYYY-MM-DD format', () => {
    const start = requestFields.find(candidate => candidate.key === 'startDate')!;
    const end = requestFields.find(candidate => candidate.key === 'endDate')!;
    const form = makeForm([start, end], { startDate: '2026-12-21', endDate: '2026-12-24' });
    expect(form.controls['startDate'].value).toBe('2026-12-21');
    expect(form.controls['endDate'].value).toBe('2026-12-24');
    expect(formBody(form, [start, end])).toEqual({ startDate: '2026-12-21', endDate: '2026-12-24' });
  });

  it('allows Save Only and Submit Request when creating or editing a draft', () => {
    expect(requestButtons(true)).toEqual({ save: true, submit: true, delete: false });
    expect(requestButtons(true, { status: 'Draft' })).toEqual({ save: true, submit: true, delete: true });
    expect(requestButtons(true, { status: 'Approved' })).toEqual({ save: false, submit: false, delete: true });
    expect(requestButtons(true, { status: 'Draft', editable: false })).toEqual({ save: false, submit: false, delete: true });
    expect(requestButtons(false, { status: 'Draft' })).toEqual({ save: false, submit: false, delete: false });
  });

  it('renders only task actions permitted by the API and keeps P7 validation text', () => {
    const actions = allowed(taskActions, { allowedOperations: ['APPROVE', 'INVITE_PARTICIPANT', 'UPDATE_PARAMETER', 'RENEW'] });
    expect(actions.map(action => action.key)).toEqual(['APPROVE', 'INVITE_PARTICIPANT', 'UPDATE_PARAMETER']);
    expect(actions[1].validationMessage).toBe('Please provide a new potential owner');
    expect(actions[2].validationMessage).toBe('Please provide a new parameter value');
    expect(allowed(taskActions, {})).toEqual([]);
  });
});
