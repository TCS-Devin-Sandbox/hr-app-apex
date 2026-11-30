import type { QueryParams } from '../../api';

export interface HourRange {
  label: string;
  /** hours relative to now; undefined = open end */
  from?: number;
  to?: number;
}

/** LOV UNIFIED_TASK_LIST.LOV.DUE of page 21 (facet P21_DUE on DUE_IN_HOURS). */
export const DUE_RANGES: HourRange[] = [
  { label: 'Overdue', to: 0 },
  { label: 'Next hour', from: 0, to: 1 },
  { label: 'Next 24 hours', from: 1, to: 24 },
  { label: 'Next 7 days', from: 24, to: 168 },
  { label: 'Next 30 days', from: 168, to: 720 },
  { label: 'More than 30 days', from: 720 },
];

/** LOV *.LOV.INITIATED of pages 18 and 21 (facets on CREATED_AGO_HOURS). */
export const INITIATED_RANGES: HourRange[] = [
  { label: 'Last hour', to: 1 },
  { label: 'Last 24 hours', from: 1, to: 24 },
  { label: 'Last 7 days', from: 24, to: 168 },
  { label: 'Last 30 days', from: 168, to: 720 },
  { label: 'Older than 30 days', from: 720 },
];

/** Local date-time without zone, the format of the API's LocalDateTime parameters. */
export function toLocalIso(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const at = (now: Date, hours: number) => toLocalIso(new Date(now.getTime() + hours * 3600_000));

/** "Due" facet -> `dueFrom` / `dueTo` of GET /tasks. */
export function dueFilters(range: HourRange | undefined, now: Date = new Date()): QueryParams {
  if (!range) return {};
  return {
    dueFrom: range.from === undefined ? undefined : at(now, range.from),
    dueTo: range.to === undefined ? undefined : at(now, range.to),
  };
}

/** "Initiated" facet (hours ago) -> `createdFrom` / `createdTo` of GET /tasks and GET /workflows. */
export function initiatedFilters(range: HourRange | undefined, now: Date = new Date()): QueryParams {
  if (!range) return {};
  return {
    createdFrom: range.to === undefined ? undefined : at(now, -range.to),
    createdTo: range.from === undefined ? undefined : at(now, -range.from),
  };
}
