import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import type { UseQueryResult } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { formatNumber } from '../../lib/format';

/** Region height of every chart of pages 1 and 9. */
export const CHART_HEIGHT = 300;

export const CHART_COLORS = ['#309fdb', '#13b6cf', '#2ebfbc', '#3caf85', '#81bb5f', '#ddde53', '#fbce4a', '#ed813e', '#e95b54', '#e85d88', '#ca589d', '#854e9b', '#5a68ad', '#afbac5', '#6e8598'];

export const chartColor = (index: number) => CHART_COLORS[index % CHART_COLORS.length];

const OTHER_COLOR = '#9e9e9e';

const visuallyHidden = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
} as const;

function useElementWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    setWidth(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

/** Gives the chart the width of its region; the chart is drawn once the region has been measured. */
export function ChartFrame({ height = CHART_HEIGHT, children }: { height?: number; children: (width: number, height: number) => ReactElement }) {
  const { ref, width } = useElementWidth();
  return (
    <Box ref={ref} aria-hidden sx={{ width: '100%', height, overflow: 'hidden' }}>
      {width > 0 && children(width, height)}
    </Box>
  );
}

export interface DataColumn<T> {
  header: string;
  value: (row: T) => string | number | null | undefined;
}

/** The numbers of a chart as a table for assistive technology (the drawing itself is aria-hidden). */
export function ChartDataTable<T>({ caption, columns, rows }: { caption: string; columns: readonly DataColumn<T>[]; rows: readonly T[] }) {
  return (
    <Box component="table" sx={visuallyHidden} aria-label={`${caption} data`}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.header} scope="col">
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {columns.map((column) => (
              <td key={column.header}>{column.value(row) ?? ''}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

interface ChartRegionProps<T> {
  title: string;
  query: UseQueryResult<T[]>;
  children: (rows: T[]) => ReactNode;
}

/** An APEX chart region: title, then the chart, or the loading / error / "No data found." state. */
export function ChartRegion<T>({ title, query, children }: ChartRegionProps<T>) {
  const rows = query.data ?? [];
  return (
    <Paper variant="outlined" component="section" aria-label={title.trim()} sx={{ p: 2, height: '100%' }}>
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      {query.isPending ? (
        <LoadingState label={`Loading ${title.trim()}`} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <Typography color="text.secondary">No data found.</Typography>
      ) : (
        children(rows)
      )}
    </Paper>
  );
}

export interface Slice {
  key: string;
  label: string;
  value: number;
  /** target of the slice link (page 1 -> page 10) */
  to?: string;
}

/**
 * "Other" threshold of the APEX pie / donut: slices below this fraction of the total are
 * drawn as one slice "Other", which has no link.
 */
export function groupOther(slices: readonly Slice[], threshold: number): Slice[] {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total <= 0 || threshold <= 0) return [...slices];
  const kept = slices.filter((slice) => slice.value / total >= threshold);
  const other = slices.filter((slice) => slice.value / total < threshold);
  if (other.length === 0) return kept;
  return [...kept, { key: '__other__', label: 'Other', value: other.reduce((sum, slice) => sum + slice.value, 0) }];
}

export const percent = (value: number, total: number) => (total > 0 ? `${formatNumber((value / total) * 100, 1)}%` : '');

/** Outer radius that leaves room for the percentage labels drawn outside the slices. */
const PIE_LABEL_WIDTH = 76;
const PIE_LABEL_HEIGHT = 36;
const pieRadius = (width: number, height: number) => Math.max(24, Math.min(width / 2 - PIE_LABEL_WIDTH, height / 2 - PIE_LABEL_HEIGHT));

interface SliceChartProps {
  slices: readonly Slice[];
  donut?: boolean;
  otherThreshold: number;
  /** accessible name of the legend */
  label: string;
}

/** Pie / donut with the legend of the APEX chart; slices and legend entries with `to` are links. */
export function SliceChart({ slices, donut = false, otherThreshold, label }: SliceChartProps) {
  const navigate = useNavigate();
  const shown = groupOther(slices, otherThreshold);
  const total = shown.reduce((sum, slice) => sum + slice.value, 0);
  const colorOf = (slice: Slice, index: number) => (slice.key === '__other__' ? OTHER_COLOR : chartColor(index));
  return (
    <Stack direction="column" spacing={1} alignItems="center">
      <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
        <ChartFrame>
          {(width, height) => (
            <PieChart width={width} height={height}>
              <Pie
                data={shown as Slice[]}
                dataKey="value"
                nameKey="label"
                innerRadius={donut ? pieRadius(width, height) * 0.69 : 0}
                outerRadius={pieRadius(width, height)}
                isAnimationActive={false}
                label={({ value }: { value: number }) => percent(value, total)}
                labelLine={false}
              >
                {shown.map((slice, index) => (
                  <Cell
                    key={slice.key}
                    fill={colorOf(slice, index)}
                    cursor={slice.to ? 'pointer' : undefined}
                    onClick={slice.to ? () => navigate(slice.to!) : undefined}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatNumber(value, 0)} />
            </PieChart>
          )}
        </ChartFrame>
      </Box>
      <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2 }}>
        {shown.map((slice, index) => (
          <Box component="li" key={slice.key} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.25 }}>
            <Box aria-hidden sx={{ width: 12, height: 12, borderRadius: '2px', bgcolor: colorOf(slice, index), flexShrink: 0 }} />
            <Typography variant="body2" component="span">
              {slice.to ? (
                <Link component={RouterLink} to={slice.to} underline="hover" color="inherit">
                  {slice.label}
                </Link>
              ) : (
                slice.label
              )}
              <Box component="span" sx={{ color: 'text.secondary' }}>
                {' '}
                {formatNumber(slice.value, 0)} ({percent(slice.value, total)})
              </Box>
            </Typography>
          </Box>
        ))}
      </Box>
    </Stack>
  );
}
