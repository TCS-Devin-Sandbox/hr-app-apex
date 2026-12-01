import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, Query } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Filter } from '../shared/models';
import { facets } from '../shared/facets';
import { Report } from '../shared/report';

// APEX: f101 P6 Search Results cards, Open Department Form, Search facets and Order By,
// export/f101/readable/application/pages/p00006.yaml:93,113,190,217,693.
@Component({
  selector: 'app-departments',
  imports: [Report, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-actions">
      <label>Order By <select [value]="sort()" (change)="sort.set($any($event.target).value)">
        <option value="departmentName,asc">Department Name</option><option value="stateProvince,asc">State Province</option>
      </select></label>
    </div>
    <app-report endpoint="departments" [cards]="card" [filters]="filters" [facetOptions]="choices()"
      (queryChanged)="filtersApplied.set($event)" rowKey="departmentId" [initialSort]="sort()" />
    <ng-template #card let-row>
      <article class="data-card">
        <h2>
          @if (session.has('EMPLOYEE')) {
            <a [routerLink]="['/departments', row['departmentId'], 'edit']">{{ row['title'] }}</a>
          } @else { {{ row['title'] }} }
        </h2>
        <p>{{ row['subtitle'] }}</p><p>{{ row['body'] }}</p><p>{{ row['secondaryBody'] }}</p>
      </article>
    </ng-template>
  `,
})
export class Departments {
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' }, { key: 'regionName', label: 'Region' },
    { key: 'countryId', label: 'Country' }, { key: 'city', label: 'City' }, { key: 'stateProvince', label: 'State Province' },
  ];
  readonly sort = signal('departmentName,asc');
  readonly filtersApplied = signal<Query>({});
  readonly choices;
  constructor(api: ApiService, readonly session: SessionService) { this.choices = facets(api, 'departmentFacets', this.filtersApplied); }
}
