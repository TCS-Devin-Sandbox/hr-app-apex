import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, errorsFrom } from '../core/services/api.service';
import { Errors } from '../shared/form-fields';
import { read } from '../shared/read';

type CalendarEvent = { requestId: number; startDate: string; endDate: string; display: string; reason: string; status: string; cssClass: string };
const dayKey = (date: Date) => date.toISOString().slice(0, 10);

// APEX: f101 P17 Calendar range, employee caption, and approved colour,
// export/f101/readable/application/pages/p00017.yaml:84,95,147.
// ASSUMPTION: A35 (Angular month grid).
@Component({
  selector: 'app-calendar',
  imports: [RouterLink, DatePipe, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-errors [errors]="errorsFrom(events.error())" />
    <section class="panel block">
      <div class="actions">
        <button type="button" (click)="shift(-1)">Previous</button>
        <h2>{{ month() | date:'MMMM yyyy':'UTC' }}</h2>
        <button type="button" (click)="shift(1)">Next</button>
        <button type="button" (click)="month.set(today)">Today</button>
      </div>
      <div class="calendar">
        @for (day of weekdays; track day) { <strong>{{ day }}</strong> }
        @for (cell of cells(); track $index) {
          <div class="calendar-day">
            @if (cell) {
              <time [attr.datetime]="cell.key">{{ cell.date }}</time>
              @for (event of cell.events; track event.requestId) {
                <a [routerLink]="['/requests', event.requestId]" class="calendar-event" [class.approved]="event.cssClass === 'apex-cal-green'"
                  [attr.title]="event.reason + ' · ' + event.status">{{ event.display }}</a>
              }
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class Calendar {
  readonly today = new Date();
  readonly month = signal(this.today);
  readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  readonly errorsFrom = errorsFrom;
  readonly events;
  readonly cells;
  constructor(api: ApiService) {
    const bounds = computed(() => {
      const year = this.month().getUTCFullYear();
      const month = this.month().getUTCMonth();
      return { start: new Date(Date.UTC(year, month, 1)), end: new Date(Date.UTC(year, month + 1, 0)) };
    });
    this.events = read<CalendarEvent[]>(api, 'calendar', () => ({ query: { start: dayKey(bounds().start), end: dayKey(bounds().end) } }));
    this.cells = computed(() => {
      const { start, end } = bounds();
      const events = this.events.value() ?? [];
      return Array.from({ length: start.getUTCDay() + end.getUTCDate() }, (_, index) => {
        const date = index - start.getUTCDay() + 1;
        if (date < 1) return null;
        const key = dayKey(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), date)));
        return { key, date, events: events.filter(event => event.startDate.slice(0, 10) <= key && event.endDate.slice(0, 10) >= key) };
      });
    });
  }
  shift(amount: number) { this.month.update(date => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, 1))); }
}
