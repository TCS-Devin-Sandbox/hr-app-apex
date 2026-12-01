import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type Point = { label: string; value: number; detail?: string; query?: Record<string, string | number> };

// APEX: f101 P1 chart regions, export/f101/readable/application/pages/p00001.yaml:41,158,678,910,1073.
// APEX: f101 P9 chart regions, export/f101/readable/application/pages/p00009.yaml:84,195,359,561.
// ASSUMPTION: A35 (keyboard-accessible bars with the exported series and values).
@Component({
  selector: 'app-series',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel block">
      <h2>{{ title() }}</h2>
      @if (!points().length) { <p>No data found</p> }
      <ul class="series">
        @for (point of points(); track $index) {
          <li>
            @if (point.query) { <a routerLink="/drill-down" [queryParams]="point.query">{{ point.label }}</a> }
            @else { <span>{{ point.label }}</span> }
            <span class="bar" aria-hidden="true"><span [style.width.%]="point.value * 100 / max()"></span></span>
            <span>{{ point.detail ?? point.value }}</span>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Series {
  readonly title = input.required<string>();
  readonly points = input<Point[]>([]);
  readonly max = computed(() => Math.max(1, ...this.points().map(point => point.value)));
}
