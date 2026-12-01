import { ChangeDetectionStrategy, Component, computed, DestroyRef, input, OnChanges, SimpleChanges, output, signal, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService, Choice, errorsFrom, FieldError, Page, Query, ReadEndpoint, Row } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { Errors } from './form-fields';
import { Column, Filter, formatValue, linkFor } from './models';

// APEX: f101 P2 Employees Interactive Report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P15 Requests Interactive Report, export/f101/readable/application/pages/p00015.yaml:41.
@Component({
  selector: 'app-report',
  imports: [RouterLink, NgTemplateOutlet, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report.html',
})
export class Report implements OnChanges {
  readonly endpoint = input.required<ReadEndpoint>();
  readonly path = input<Record<string, string | number>>({});
  readonly extra = input<Query>({});
  readonly columns = input<readonly Column[]>([]);
  readonly filters = input<readonly Filter[]>([]);
  readonly initialSort = input('');
  readonly rowKey = input('id');
  readonly cards = input<TemplateRef<{ $implicit: Row }> | null>(null);
  readonly actions = input<TemplateRef<{ $implicit: Row }> | null>(null);
  readonly facetOptions = input<Record<string, Choice[]>>({});
  readonly rowsLoaded = output<Row[]>();
  readonly queryChanged = output<Query>();
  readonly result = signal<Page | null>(null);
  readonly values = signal<Query>({});
  readonly options = signal<Record<string, Choice[]>>({});
  readonly sort = signal('');
  readonly page = signal(0);
  readonly size = signal(20);
  readonly busy = signal(false);
  readonly errors = signal<FieldError[]>([]);
  readonly visibleColumns = computed(() => this.columns().filter(column => !column.role || this.session.has(column.role)));
  readonly formatValue = formatValue;
  readonly linkFor = linkFor;
  private request?: Subscription;
  private loadedLoves = new Set<string>();

  constructor(private api: ApiService, private session: SessionService, private destroyRef: DestroyRef) {}

  ngOnChanges(changes: SimpleChanges) {
    if (!(changes["endpoint"] || changes["path"] || changes["extra"] || changes["initialSort"] || changes["filters"])) return;
    this.sort.set(this.initialSort());
    this.page.set(0);
    this.refresh();
    this.loadChoices();
  }

  refresh() {
    this.request?.unsubscribe();
    this.busy.set(true);
    this.errors.set([]);
    const query = { ...this.extra(), ...this.values(), page: this.page(), size: this.size(), sort: this.sort() };
    this.request = this.api.call<Page>(this.endpoint(), { path: this.path(), query })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: page => {
          this.result.set(page);
          this.rowsLoaded.emit(page.content);
          this.busy.set(false);
        },
        error: error => {
          this.errors.set(errorsFrom(error));
          this.busy.set(false);
        },
      });
  }

  apply(form: HTMLFormElement) {
    this.values.set(Object.fromEntries(new FormData(form)) as Query);
    this.queryChanged.emit({ ...this.values() });
    this.goTo(0);
  }

  reset(form: HTMLFormElement) {
    form.reset();
    this.values.set({});
    this.sort.set(this.initialSort());
    this.queryChanged.emit({});
    this.goTo(0);
  }

  goTo(page: number) {
    this.page.set(page);
    this.refresh();
  }

  resize(size: string) {
    this.size.set(Number(size));
    this.goTo(0);
  }

  order(column: string) {
    this.sort.set(`${column},${this.sort() === `${column},asc` ? 'desc' : 'asc'}`);
    this.goTo(0);
  }

  direction(column: string) {
    if (this.sort() === `${column},asc`) return 'ascending';
    if (this.sort() === `${column},desc`) return 'descending';
    return null;
  }

  choiceList(filter: Filter) {
    return this.facetOptions()[filter.key] ?? this.options()[filter.key] ??
      filter.options?.map(value => ({ value, label: value }));
  }

  private loadChoices() {
    if (!this.session.user()) return;
    for (const filter of this.filters()) {
      if (!filter.choices || this.loadedLoves.has(filter.key)) continue;
      this.loadedLoves.add(filter.key);
      this.api.call<Choice[]>('lov', { path: { name: filter.choices } })
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: choices => this.options.update(all => ({ ...all, [filter.key]: choices })),
          error: error => this.errors.set(errorsFrom(error)),
        });
    }
  }
}
