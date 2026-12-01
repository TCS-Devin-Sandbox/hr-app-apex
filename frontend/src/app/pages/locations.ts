import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, Query, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { facets } from '../shared/facets';
import { Filter } from '../shared/models';
import { Report } from '../shared/report';

// APEX: f101 P11 Locations Map pins, tooltips and link to P14, and Search/Reset facets,
// export/f101/readable/application/pages/p00011.yaml:84,143,196,252,698.
// ASSUMPTION: A35 (offline latitude/longitude plot in place of the managed APEX basemap).
@Component({
  selector: 'app-locations',
  imports: [Report, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="panel map" aria-label="Locations">
      @for (point of points(); track $index) {
        <button type="button" class="map-point" [style.left.%]="point.x" [style.top.%]="point.y"
          [attr.title]="point.row['tooltip']" [attr.aria-label]="point.row['departmentName'] + ', ' + point.row['city']"
          (click)="selected.set(point.row)"></button>
      }
    </div>
    @if (selected(); as location) {
      <div class="panel block">
        <strong>{{ location['departmentName'] }}</strong>
        <p>{{ location['streetAddress'] }}, {{ location['city'] }} {{ location['postalCode'] }}</p>
        @if (session.has('EMPLOYEE')) { <a [routerLink]="['/locations', location['locationId'], 'edit']">Location Form</a> }
      </div>
    }
    <app-report endpoint="locations" [filters]="filters" [facetOptions]="choices()" [cards]="card"
      (rowsLoaded)="updatePoints($event)" (queryChanged)="filtersApplied.set($event)" />
    <ng-template #card let-row>
      <article class="data-card"><h2>{{ row['departmentName'] }}</h2>
        @if (session.has('EMPLOYEE')) {
          <a [routerLink]="['/locations', row['locationId'], 'edit']">{{ row['city'] }}</a>
        } @else { <p>{{ row['city'] }}</p> }
        <p>{{ row['streetAddress'] }}</p>
      </article>
    </ng-template>
  `,
})
export class Locations {
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' }, { key: 'city', label: 'City' },
    { key: 'stateProvince', label: 'State Province' }, { key: 'countryId', label: 'Country' },
    { key: 'departmentName', label: 'Department' },
  ];
  readonly selected = signal<Row | undefined>(undefined);
  readonly rows = signal<Row[]>([]);
  readonly filtersApplied = signal<Query>({});
  readonly choices;
  readonly points = computed(() => this.rows().filter(row => typeof row['latitude'] === 'number' && typeof row['longitude'] === 'number')
    .map(row => ({ row, x: (Number(row['longitude']) + 180) / 3.6, y: (90 - Number(row['latitude'])) / 1.8 })));
  constructor(api: ApiService, readonly session: SessionService) { this.choices = facets(api, 'locationFacets', this.filtersApplied); }
  updatePoints(rows: Row[]) { this.selected.set(undefined); this.rows.set(rows); }
}
