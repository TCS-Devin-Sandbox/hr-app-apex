// Calendar days as ISO strings (yyyy-MM-dd); no time zone is involved.

const pad = (n: number) => String(n).padStart(2, '0');

export const isoDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDay = (iso: string) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

export const addDays = (iso: string, days: number) => {
  const date = parseDay(iso);
  date.setDate(date.getDate() + days);
  return isoDay(date);
};

export interface Month {
  year: number;
  /** 0 = January */
  month: number;
}

export const monthOf = (date: Date): Month => ({ year: date.getFullYear(), month: date.getMonth() });

export const addMonths = ({ year, month }: Month, count: number): Month => monthOf(new Date(year, month + count, 1));

export const firstDay = ({ year, month }: Month) => isoDay(new Date(year, month, 1));

export const lastDay = ({ year, month }: Month) => isoDay(new Date(year, month + 1, 0));

export const monthTitle = ({ year, month }: Month) => new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** The weeks (Sunday to Saturday) that cover the month, including the days of the adjacent months. */
export function monthWeeks(month: Month): string[][] {
  const first = firstDay(month);
  const last = lastDay(month);
  let day = addDays(first, -parseDay(first).getDay());
  const weeks: string[][] = [];
  while (day <= last) {
    const week: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export const longDay = (iso: string) => parseDay(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
