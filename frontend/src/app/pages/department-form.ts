import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormDefinition, RecordForm } from '../shared/record-form';
import { departmentFields } from './data/apex-fields';

// APEX: f101 P13 Department Form and Process form Department Form, export/f101/readable/application/pages/p00013.yaml:41,554.
// APEX: f101 P13 Delete button, export/f101/readable/application/pages/p00013.yaml:399.
@Component({
  selector: 'app-department-form',
  imports: [RecordForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-record-form [definition]="definition" [id]="id()" />',
})
export class DepartmentForm {
  readonly id = input<string>();
  readonly definition: FormDefinition = {
    fields: departmentFields, get: 'department', create: 'createDepartment', update: 'saveDepartment',
    // ASSUMPTION: A38 (English default for the APEX DELETE_MSG substitution).
    delete: 'deleteDepartment', list: '/departments', confirm: 'Would you like to perform this delete action?',
  };
}
