import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Filter, formatValue } from '../shared/models';
import { Report } from '../shared/report';

// APEX: f101 P18 Initiated by Me Smart Filters and My Workflows report,
// export/f101/readable/application/pages/p00018.yaml:80,586,865.
// ASSUMPTION: A2, A34 (admin access and contract filters).
@Component({
  selector: 'app-workflows',
  imports: [Report, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-actions"><label>Sort By
      <select [value]="sort()" (change)="sort.set($any($event.target).value)">
        <option value="createdOn,desc">Create Date</option>
        <option value="lastUpdatedOn,desc">Last Updated</option>
      </select>
    </label></div>
    <app-report endpoint="workflows" [cards]="card" [filters]="filters" [initialSort]="sort()" rowKey="workflowId" />
    <ng-template #card let-row>
      <article class="data-card">
        <h2><a [routerLink]="['/workflows', row['workflowId']]">{{ row['title'] }}</a></h2>
        <p>{{ row['workflowDefName'] }} · {{ row['initiator'] }}</p>
        <p><span class="status">{{ row['stateLabel'] }}</span> {{ formatValue(row['createdOn'], 'SINCE') }}</p>
      </article>
    </ng-template>
  `,
})
export class Workflows {
  readonly sort = signal('createdOn,desc');
  readonly formatValue = formatValue;
  readonly filters: readonly Filter[] = [
    { key: 'search', label: 'Search' }, { key: 'type', label: 'Type' },
    { key: 'state', label: 'State', choices: 'workflow-states' }, { key: 'initiator', label: 'Initiator' },
    { key: 'createdFrom', label: 'Initiated From', type: 'datetime-local' }, { key: 'createdTo', label: 'Initiated To', type: 'datetime-local' },
  ];
}
