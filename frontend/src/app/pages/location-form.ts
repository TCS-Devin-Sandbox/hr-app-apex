import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormDefinition, RecordForm } from '../shared/record-form';
import { locationFields } from './data/apex-fields';

// APEX: f101 P14 Location Form and Process form Location Form, export/f101/readable/application/pages/p00014.yaml:41,784.
// APEX: f101 P14 Delete button, export/f101/readable/application/pages/p00014.yaml:629.
@Component({
  selector: 'app-location-form',
  imports: [RecordForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-record-form [definition]="definition" [id]="id()" />',
})
export class LocationForm {
  readonly id = input<string>();
  readonly definition: FormDefinition = {
    fields: locationFields, get: 'location', create: 'createLocation', update: 'saveLocation',
    // ASSUMPTION: A38 (English default for the APEX DELETE_MSG substitution).
    delete: 'deleteLocation', list: '/locations', confirm: 'Would you like to perform this delete action?',
  };
}
