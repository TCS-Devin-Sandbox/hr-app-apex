import { FormControl } from '@angular/forms';
import { allowed, taskActions } from '../pages/data/task-actions';
import { employeeFields, gridFields } from '../pages/data/apex-fields';
import { fieldValidator, formBody, isIsoDate, makeForm, requestButtons } from './rules';

// APEX: f101 P3 First Name/P22 optional grid First Name,
// export/f101/readable/application/pages/p00003.yaml:184,220 and export/f101/readable/application/pages/p00022.yaml:284.
// APEX: f101 P16 buttons and P7 capabilities,
// export/f101/readable/application/pages/p00016.yaml:628,665 and export/f101/readable/application/pages/p00007.yaml:3480.
describe('Exported form rules', () => {
  it('applies P3 requiredness while preserving optional First Name in P22', () => {
    const field = employeeFields.find(candidate => candidate.key === 'firstName')!;
    expect(fieldValidator(field)(new FormControl(' '))).toEqual({ required: 'First Name must have some value.' });
    const grid = gridFields.find(candidate => candidate.key === 'firstName')!;
    expect(fieldValidator(grid)(new FormControl(''))).toBeNull();
  });

  it('accepts valid ISO leap days and rejects invalid calendar dates or formats', () => {
    expect(isIsoDate('2024-02-29')).toBeTrue();
    expect(isIsoDate('2025-02-29')).toBeFalse();
    expect(isIsoDate('02/28/2024')).toBeFalse();
  });

  it('validates numeric controls and serialises numeric LOV values', () => {
    const fields = [{ key: 'salary', label: 'Salary', kind: 'number' },
      { key: 'departmentId', label: 'Department', kind: 'select', numberValue: true }] as const;
    expect(fieldValidator(fields[0])(new FormControl('abc'))).toEqual({ numeric: true });
    const form = makeForm(fields, { salary: '4200.50', departmentId: '20' });
    expect(formBody(form, fields)).toEqual({ salary: 4200.5, departmentId: 20 });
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
