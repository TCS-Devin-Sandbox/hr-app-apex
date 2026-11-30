import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiError, renderWithProviders } from '../../test';
import { monthWeeks } from './calendarDates';
import CalendarPage, { MAX_EVENTS_PER_DAY } from './CalendarPage';

const events = [
  { requestId: 1, employeeId: 100, startDate: '2024-03-04', endDate: '2024-03-06', reason: 'Vacation', status: 'Approved', display: 'Steven King', days: 3, cssClass: 'apex-cal-green' },
  { requestId: 2, employeeId: 101, startDate: '2024-03-05', endDate: '2024-03-05', reason: 'Sick Leave', status: 'Under Review', display: 'Neena Yang', days: 1, cssClass: 'apex-cal-gray' },
  // ends before it starts: placed on its start date
  { requestId: 3, employeeId: 102, startDate: '2024-03-20', endDate: '2024-03-18', reason: 'Other', status: 'Submitted', display: 'Lex Garcia', days: -1, cssClass: 'apex-cal-gray' },
];

const cell = (name: string) => screen.getByRole('cell', { name });

describe('CalendarPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2024, 2, 15, 12));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the requests of the visible weeks on the month grid', async () => {
    const { api } = renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => events } });
    expect(await screen.findByRole('table', { name: 'March 2024' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);

    const { query } = api.calls('GET /calendar')[0];
    expect(query.get('start')).toBe('2024-02-25');
    expect(query.get('end')).toBe('2024-04-06');

    // a request spans each of its days
    for (const day of ['Monday, March 4, 2024', 'Tuesday, March 5, 2024', 'Wednesday, March 6, 2024']) {
      expect(within(cell(day)).getByText('Steven King')).toBeInTheDocument();
    }
    expect(within(cell('Thursday, March 7, 2024')).queryByText('Steven King')).not.toBeInTheDocument();
    expect(within(cell('Tuesday, March 5, 2024')).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Steven King', 'Neena Yang']);
    expect(within(cell('Wednesday, March 20, 2024')).getByText('Lex Garcia')).toBeInTheDocument();
    expect(within(cell('Monday, March 18, 2024')).queryByText('Lex Garcia')).not.toBeInTheDocument();
    expect(cell('Friday, March 15, 2024')).toHaveAttribute('aria-current', 'date');
  });

  it('colours approved requests green and the others gray, and shows the details as tooltip', async () => {
    const { user } = renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => events } });
    await screen.findByRole('table', { name: 'March 2024' });
    const approved = within(cell('Monday, March 4, 2024')).getByText('Steven King');
    expect(approved).toHaveAttribute('data-css-class', 'apex-cal-green');
    expect(within(cell('Tuesday, March 5, 2024')).getByText('Neena Yang')).toHaveAttribute('data-css-class', 'apex-cal-gray');

    await user.hover(approved);
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('ID = 1');
    expect(tooltip).toHaveTextContent('REASON = Vacation');
    expect(tooltip).toHaveTextContent('STATUS = Approved');
    expect(tooltip).toHaveTextContent('DAYS = 3');
    // events have no link
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('navigates between months and back to today, loading each range from the server', async () => {
    const { user, api } = renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => [] } });
    await screen.findByRole('table', { name: 'March 2024' });

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('table', { name: 'April 2024' })).toBeInTheDocument();
    expect(api.calls('GET /calendar').at(-1)!.query.get('start')).toBe('2024-03-31');
    expect(api.calls('GET /calendar').at(-1)!.query.get('end')).toBe('2024-05-04');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByRole('table', { name: 'February 2024' })).toBeInTheDocument();
    expect(api.calls('GET /calendar').at(-1)!.query.get('start')).toBe('2024-01-28');

    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(await screen.findByRole('table', { name: 'March 2024' })).toBeInTheDocument();
  });

  it('shows at most 10 events per day', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({ ...events[1], requestId: 100 + index, display: `Employee ${String(index).padStart(2, '0')}` }));
    renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => many } });
    await screen.findByRole('table', { name: 'March 2024' });
    const day = cell('Tuesday, March 5, 2024');
    expect(within(day).getAllByRole('listitem')).toHaveLength(MAX_EVENTS_PER_DAY);
    expect(within(day).getByText('+2 more')).toBeInTheDocument();
  });

  it('lists the events of the month in the list view', async () => {
    const { user, api } = renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => events } });
    await screen.findByRole('table', { name: 'March 2024' });
    await user.click(screen.getByRole('button', { name: 'List' }));
    const list = await screen.findByRole('table', { name: 'Events' });
    expect(within(list).getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual(['3/4/20243/6/2024Steven King', '3/5/20243/5/2024Neena Yang', '3/20/20243/18/2024Lex Garcia']);
    const { query } = api.calls('GET /calendar').at(-1)!;
    expect(query.get('start')).toBe('2024-03-01');
    expect(query.get('end')).toBe('2024-03-31');
  });

  it('shows a load error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(<CalendarPage />, { route: '/requests/calendar', api: { 'GET /calendar': () => apiError(500, 'Calendar failed') } });
    expect(await screen.findByText('Calendar failed')).toBeInTheDocument();
  });
});

describe('monthWeeks', () => {
  it('covers the month with whole weeks starting on Sunday', () => {
    const weeks = monthWeeks({ year: 2024, month: 1 });
    expect(weeks).toHaveLength(5);
    expect(weeks[0][0]).toBe('2024-01-28');
    expect(weeks[4][6]).toBe('2024-03-02');
    // a month that starts on Sunday has no leading days
    expect(monthWeeks({ year: 2024, month: 8 })[0][0]).toBe('2024-09-01');
  });
});
