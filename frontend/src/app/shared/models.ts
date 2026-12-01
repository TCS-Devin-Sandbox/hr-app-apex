import { Role, Row } from '../core/services/api.service';

export type Field = {
  key: string;
  label: string;
  kind: 'text' | 'number' | 'date' | 'select' | 'display' | 'password' | 'checkbox' | 'textarea' | 'datetime';
  required?: boolean;
  max?: number;
  format?: string;
  lov?: string;
  numberValue?: boolean;
  emptyLabel?: string;
  existingOnly?: boolean;
  initial?: string;
};
export type Column = {
  key: string;
  label: string;
  display?: string;
  format?: string;
  role?: Role;
  sortable?: boolean;
  link?: string;
};
export type Filter = { key: string; label: string; type?: 'date' | 'number' | 'datetime-local'; choices?: string; options?: readonly string[] };

export function formatValue(value: unknown, mask?: string): string {
  if (value == null) return '';
  if (mask?.startsWith('FML') && typeof value === 'number') {
    const digits = mask.endsWith('D00') ? 2 : 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits,
    }).format(value);
  }
  if (mask === '999990D00' && typeof value === 'number') return value.toFixed(2);
  if (mask === 'YYYY-MM-DD HH24:MI:SS') return String(value).replace('T', ' ').slice(0, 19);
  if (mask === 'YYYY-MM-DD HH24:MI') return String(value).replace('T', ' ').slice(0, 16);
  if (mask === 'YYYY-MM-DD') return String(value).slice(0, 10);
  if (mask === 'SINCE') {
    const seconds = (new Date(String(value)).getTime() - Date.now()) / 1000;
    if (Number.isFinite(seconds)) {
      const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
      if (Math.abs(seconds) >= 86400) return relative.format(Math.round(seconds / 86400), 'day');
      if (Math.abs(seconds) >= 3600) return relative.format(Math.round(seconds / 3600), 'hour');
      return relative.format(Math.round(seconds / 60), 'minute');
    }
  }
  return String(value);
}

export function parseNumericInput(value: unknown, mask?: string): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NaN;
  if (typeof value !== 'string') return Number.NaN;
  const raw = value.trim();
  if (!raw) return Number.NaN;
  if (mask?.startsWith('FML')) {
    if (!/^(?:-?\$|\$-?)?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(raw)) return Number.NaN;
    return Number(raw.replace(/[$,\s]/g, ''));
  }
  if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) return Number.NaN;
  return Number(raw);
}

export function formatInputValue(value: unknown, field: Field): unknown {
  if (value == null || value === '') return null;
  if ((field.kind === 'date' || field.kind === 'datetime') && field.format) return formatValue(value, field.format);
  if (field.kind === 'number' && field.format) {
    const parsed = parseNumericInput(value, field.format);
    return Number.isFinite(parsed) ? formatValue(parsed, field.format) : String(value);
  }
  return value;
}

export function linkFor(template: string, row: Row) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => encodeURIComponent(String(row[key])));
}
