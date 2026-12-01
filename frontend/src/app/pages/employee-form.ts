import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormDefinition, RecordForm } from '../shared/record-form';
import { employeeFields } from './data/apex-fields';

// APEX: f101 P3 Employee Form and Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:41,975.
// APEX: f101 P3 Delete button, export/f101/readable/application/pages/p00003.yaml:820.
@Component({
  selector: 'app-employee-form',
  imports: [RecordForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-record-form [definition]="definition" [id]="id()" />',
})
export class EmployeeForm {
  readonly id = input<string>();
  readonly definition: FormDefinition = {
    fields: employeeFields, get: 'employee', create: 'createEmployee', update: 'saveEmployee',
    // ASSUMPTION: A38 (English default for the APEX DELETE_MSG substitution).
    delete: 'deleteEmployee', list: '/employees', confirm: 'Would you like to perform this delete action?',
  };
}
