// Display formats of the legacy application (DISCOVERY U5). The API sends ISO-8601.

function parse(value: string | Date): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  // a plain date is a calendar day, not midnight UTC
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** APEX application default mask `DS`: en-US short date, e.g. 3/1/2024. */
export function formatDate(value: string | Date | null | undefined): string {
  if (value == null || value === '') return '';
  const date = parse(value);
  return date ? date.toLocaleDateString('en-US') : String(value);
}

/** en-US short date and time, e.g. 3/1/2024, 10:15 AM. */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (value == null || value === '') return '';
  const date = parse(value);
  return date ? date.toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }) : String(value);
}

/** Explicit mask `YYYY-MM-DD`. */
export function formatIsoDate(value: string | Date | null | undefined): string {
  if (value == null || value === '') return '';
  if (typeof value === 'string') return value.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/** Mask `FML999G999G999G990`: `$` with thousands separators, no decimals. */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

/** Thousands separators. */
export function formatNumber(value: number | null | undefined, maximumFractionDigits = 2): string {
  if (value == null) return '';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(value);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** Mask `SINCE`: relative time such as "3 hours ago" or "in 2 days". */
export function formatSince(value: string | Date | null | undefined, now: Date = new Date()): string {
  if (value == null || value === '') return '';
  const date = parse(value);
  if (!date) return String(value);
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const formatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'always' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === 'second') return formatter.format(Math.trunc(seconds / size), unit);
  }
  return '';
}
