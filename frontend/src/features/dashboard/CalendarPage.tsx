import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { formatDate } from '../../lib/format';
import { calendarKeys, fetchCalendar, type CalendarEvent } from './api';
import { WEEKDAYS, addMonths, firstDay, isoDay, lastDay, longDay, monthOf, monthTitle, monthWeeks, type Month } from './calendarDates';

/** "Maximum events / day" of the calendar region. */
export const MAX_EVENTS_PER_DAY = 10;

type View = 'month' | 'list';

// CSS_CLASS column of the region query: Approved = apex-cal-green, everything else apex-cal-gray.
const EVENT_COLORS: Record<string, { bgcolor: string; color: string }> = {
  'apex-cal-green': { bgcolor: '#2e7d32', color: '#fff' },
  'apex-cal-gray': { bgcolor: '#757575', color: '#fff' },
};

const startOf = (event: CalendarEvent) => event.startDate ?? '';
/** A request that ends before it starts is placed on its start date (backend DR-4). */
const endOf = (event: CalendarEvent) => (event.endDate != null && event.endDate >= startOf(event) ? event.endDate : startOf(event));

const bySort = (a: CalendarEvent, b: CalendarEvent) =>
  startOf(a).localeCompare(startOf(b)) || (a.display ?? '').localeCompare(b.display ?? '') || (a.requestId ?? 0) - (b.requestId ?? 0);

/** Supplemental information of the region, shown as the tooltip of an event. */
function EventDetails({ event }: { event: CalendarEvent }) {
  return (
    <Box sx={{ whiteSpace: 'pre-line' }}>
      {`ID = ${event.requestId ?? ''}\nREASON = ${event.reason ?? ''}\nSTATUS = ${event.status ?? ''}\nDAYS = ${event.days ?? ''}`}
    </Box>
  );
}

function EventChip({ event }: { event: CalendarEvent }) {
  const colors = EVENT_COLORS[event.cssClass ?? ''] ?? EVENT_COLORS['apex-cal-gray'];
  return (
    <Tooltip title={<EventDetails event={event} />} arrow>
      <Box
        component="li"
        tabIndex={0}
        data-css-class={event.cssClass}
        sx={{ ...colors, borderRadius: 0.5, px: 0.5, mb: '2px', fontSize: 12, lineHeight: 1.4, overflowWrap: 'anywhere' }}
      >
        {event.display}
      </Box>
    </Tooltip>
  );
}

function MonthGrid({ month, events, today }: { month: Month; events: readonly CalendarEvent[]; today: string }) {
  const weeks = monthWeeks(month);
  const first = firstDay(month);
  const last = lastDay(month);
  return (
    <Box component="table" aria-label={monthTitle(month)} sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {WEEKDAYS.map((weekday) => (
            <Box component="th" scope="col" key={weekday} sx={{ border: 1, borderColor: 'divider', p: 0.5, typography: 'body2', fontWeight: 600 }}>
              {weekday}
            </Box>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((day) => {
              const ofDay = events.filter((event) => startOf(event) <= day && day <= endOf(event));
              const shown = ofDay.slice(0, MAX_EVENTS_PER_DAY);
              const outside = day < first || day > last;
              return (
                <Box
                  component="td"
                  key={day}
                  aria-label={longDay(day)}
                  aria-current={day === today ? 'date' : undefined}
                  sx={{ border: 1, borderColor: 'divider', verticalAlign: 'top', height: 110, p: 0.5, bgcolor: day === today ? 'action.hover' : undefined }}
                >
                  <Typography variant="body2" sx={{ textAlign: 'right', color: outside ? 'text.disabled' : 'text.primary', fontWeight: day === today ? 700 : 400 }}>
                    {Number(day.slice(8, 10))}
                  </Typography>
                  {shown.length > 0 && (
                    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                      {shown.map((event) => (
                        <EventChip key={event.requestId} event={event} />
                      ))}
                    </Box>
                  )}
                  {ofDay.length > shown.length && (
                    <Typography variant="caption" color="text.secondary">
                      +{ofDay.length - shown.length} more
                    </Typography>
                  )}
                </Box>
              );
            })}
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

function EventList({ events }: { events: readonly CalendarEvent[] }) {
  if (events.length === 0) return <Typography color="text.secondary">No events to display</Typography>;
  return (
    <Box component="table" aria-label="Events" sx={{ width: '100%', borderCollapse: 'collapse', '& th, & td': { borderBottom: 1, borderColor: 'divider', p: 1, textAlign: 'left', typography: 'body2' } }}>
      <thead>
        <tr>
          <th scope="col">Start</th>
          <th scope="col">End</th>
          <th scope="col">Event</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.requestId}>
            <td>{formatDate(event.startDate)}</td>
            <td>{formatDate(event.endDate)}</td>
            <td>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'inline-block' }}>
                <EventChip event={event} />
              </Box>
            </td>
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

// APEX page 17 "Calendar": the requests in status Approved, Submitted and Under Review of every employee
// on a month calendar, plus the list view. Events have no link and cannot be dragged.
export default function CalendarPage() {
  const [month, setMonth] = useState<Month>(() => monthOf(new Date()));
  const [view, setView] = useState<View>('month');
  const today = isoDay(new Date());

  // month view: the visible weeks; list view: the month itself
  const range = useMemo(() => {
    if (view === 'list') return { start: firstDay(month), end: lastDay(month) };
    const weeks = monthWeeks(month);
    return { start: weeks[0][0], end: weeks[weeks.length - 1][6] };
  }, [month, view]);

  const query = useQuery({
    queryKey: calendarKeys.range(range.start, range.end),
    queryFn: ({ signal }) => fetchCalendar(range.start, range.end, signal),
    placeholderData: (previous) => previous,
  });
  const events = useMemo(() => [...(query.data ?? [])].sort(bySort), [query.data]);

  return (
    <>
      <PageHeader title="Calendar" />
      <Paper variant="outlined" component="section" aria-label="Calendar" sx={{ p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
          <IconButton aria-label="Previous" onClick={() => setMonth((current) => addMonths(current, -1))}>
            <ChevronLeftIcon />
          </IconButton>
          <IconButton aria-label="Next" onClick={() => setMonth((current) => addMonths(current, 1))}>
            <ChevronRightIcon />
          </IconButton>
          <Button variant="outlined" size="small" onClick={() => setMonth(monthOf(new Date()))}>
            Today
          </Button>
          <Typography component="h2" variant="h6" aria-live="polite" sx={{ flex: 1, textAlign: 'center' }}>
            {monthTitle(month)}
          </Typography>
          <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, next: View | null) => next && setView(next)} aria-label="View">
            <ToggleButton value="month">Month</ToggleButton>
            <ToggleButton value="list">List</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        {query.isPending || (view === 'list' && query.isPlaceholderData) ? (
          <LoadingState label="Loading Calendar" />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : view === 'month' ? (
          <MonthGrid month={month} events={events} today={today} />
        ) : (
          <EventList events={events} />
        )}
      </Paper>
    </>
  );
}
