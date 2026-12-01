import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Row } from '../core/services/api.service';
import { Column, formatValue, linkFor } from './models';

// APEX: f101 P5 Details and Department classic reports, export/f101/readable/application/pages/p00005.yaml:125,855.
// APEX: f101 P7 Overview, Details, Comments and History, export/f101/readable/application/pages/p00007.yaml:197,532,1108,1650.
@Component({
  selector: 'app-simple-table',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (title()) { <h2>{{ title() }}</h2> }
    @if (rows().length) {
      <div class="table-wrap">
        <table>
          <thead><tr>@for (column of columns(); track column.key) { <th scope="col">{{ column.label }}</th> }</tr></thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>@for (column of columns(); track column.key) {
                <td>@if (column.link) {
                  <a [routerLink]="linkFor(column.link, row)">{{ formatValue(row[column.display ?? column.key], column.format) }}</a>
                } @else {
                  {{ formatValue(row[column.display ?? column.key] ?? row[column.key], column.format) }}
                }</td>
              }</tr>
            }
          </tbody>
        </table>
      </div>
    } @else { <p class="empty">No data found.</p> }
  `,
})
export class SimpleTable {
  readonly rows = input<readonly Row[]>([]);
  readonly columns = input.required<readonly Column[]>();
  readonly title = input('');
  readonly formatValue = formatValue;
  readonly linkFor = linkFor;
}
