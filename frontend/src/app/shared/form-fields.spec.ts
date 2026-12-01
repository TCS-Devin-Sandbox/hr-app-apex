import { TestBed } from '@angular/core/testing';
import { employeeFields, requestFields } from '../pages/data/apex-fields';
import { FormFields } from './form-fields';
import { makeForm } from './rules';

// APEX: f101 P3 Hire Date/Salary and P16 Start/End Date format masks and validations,
// export/f101/readable/application/pages/p00003.yaml:458,580 and export/f101/readable/application/pages/p00016.yaml:282,344.
// ASSUMPTION: A21, A40.
describe('FormFields formatting and client errors', () => {
  it('renders masked date and currency inputs using export masks and reformats salary on blur', () => {
    const fields = employeeFields.filter(field => ['hireDate', 'salary'].includes(field.key));
    const form = makeForm(fields, { hireDate: '2026-12-21', salary: 5200 });
    const fixture = TestBed.createComponent(FormFields);
    fixture.componentRef.setInput('fields', fields);
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const hireInput = root.querySelector<HTMLInputElement>('#field-hireDate')!;
    const salaryInput = root.querySelector<HTMLInputElement>('#field-salary')!;
    expect(hireInput.type).toBe('text');
    expect(hireInput.placeholder).toBe('YYYY-MM-DD');
    expect(hireInput.value).toBe('2026-12-21');
    expect(salaryInput.type).toBe('text');
    expect(salaryInput.value).toBe('$5,200.00');

    salaryInput.value = '5700';
    salaryInput.dispatchEvent(new Event('input'));
    salaryInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(form.controls['salary'].value).toBe('$5,700.00');
    expect(salaryInput.value).toBe('$5,700.00');
  });

  it('displays required, numeric, and date client validation messages plus server errors', () => {
    const fields = [
      employeeFields.find(field => field.key === 'firstName')!,
      employeeFields.find(field => field.key === 'hireDate')!,
      employeeFields.find(field => field.key === 'salary')!,
    ];
    const form = makeForm(fields, { firstName: '', hireDate: '12/21/2026', salary: 'not-a-number' });
    const fixture = TestBed.createComponent(FormFields);
    fixture.componentRef.setInput('fields', fields);
    fixture.componentRef.setInput('form', form);
    fixture.componentRef.setInput('submitted', true);
    fixture.componentRef.setInput('errors', [{ field: 'salary', message: 'Server salary error' }]);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('#field-firstName-errors')?.textContent?.trim()).toBe('First Name must have some value.');
    expect(root.querySelector('#field-hireDate-errors')?.textContent?.trim()).toBe('Hire Date does not match format YYYY-MM-DD.');
    expect(root.querySelector('#field-salary-errors')?.textContent).toContain('Salary must be numeric.');
    expect(root.querySelector('#field-salary-errors')?.textContent).toContain('Server salary error');
  });

  it('renders P16 Start Date and End Date with YYYY-MM-DD mask instead of browser locale', () => {
    const fields = requestFields.filter(field => ['startDate', 'endDate'].includes(field.key));
    const form = makeForm(fields, { startDate: '2026-12-21', endDate: '2026-12-24' });
    const fixture = TestBed.createComponent(FormFields);
    fixture.componentRef.setInput('fields', fields);
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector<HTMLInputElement>('#field-startDate')?.value).toBe('2026-12-21');
    expect(root.querySelector<HTMLInputElement>('#field-endDate')?.value).toBe('2026-12-24');
  });
});
