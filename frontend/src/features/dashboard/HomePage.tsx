import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import GroupIcon from '@mui/icons-material/Group';
import InsightsIcon from '@mui/icons-material/Insights';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from 'recharts';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { formatNumber } from '../../lib/format';
import {
  dashboardKeys,
  fetchEmployeesByDepartment,
  fetchEmployeesByHireYear,
  fetchEmployeesByJob,
  fetchKpis,
  fetchSalaryDistribution,
  fetchSalaryGrowth,
  type SalaryGrowthSeries,
} from './api';
import { ChartDataTable, ChartFrame, ChartRegion, SliceChart, chartColor } from './chartParts';

// Font APEX classes of the ICON column of the KPI query (p00001.yaml).
const KPI_ICONS: Record<string, ReactNode> = {
  'fa fa-users': <GroupIcon fontSize="large" />,
  'fa fa-building-o': <BusinessOutlinedIcon fontSize="large" />,
  'fa fa-money-bag': <PaymentsOutlinedIcon fontSize="large" />,
  'fa fa-briefcase': <WorkOutlineIcon fontSize="large" />,
};

const integer = (value: number) => formatNumber(value, 0);

/** Region 10: cards with title, value and icon; the cards have no action (LINK is null in the query). */
function KpiCards() {
  const query = useQuery({ queryKey: dashboardKeys.kpis, queryFn: ({ signal }) => fetchKpis(signal) });
  if (query.isPending) return <LoadingState label="Loading KPI Cards" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  return (
    <Box component="ul" aria-label="KPI Cards" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      {query.data.map((card) => (
        <Paper key={card.title} component="li" variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box aria-hidden sx={{ color: 'primary.main', display: 'flex' }}>
            {KPI_ICONS[card.icon ?? ''] ?? <InsightsIcon fontSize="large" />}
          </Box>
          <Box>
            <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
              {card.title}
            </Typography>
            <Typography variant="h5" component="p">
              {card.value}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}

/** Rows `{ year, <department name>: cumulative salary }` of the stacked area, years ascending (sort Label Ascending). */
export function salaryGrowthRows(series: readonly SalaryGrowthSeries[]): Record<string, number>[] {
  const byYear = new Map<number, Record<string, number>>();
  for (const one of series) {
    for (const point of one.points ?? []) {
      if (point.year == null) continue;
      const row = byYear.get(point.year) ?? { year: point.year };
      // "render gap as zero"
      row[one.departmentName ?? ''] = point.cumulativeSalary ?? 0;
      byYear.set(point.year, row);
    }
  }
  const rows = [...byYear.values()].sort((a, b) => a.year - b.year);
  for (const row of rows) for (const one of series) row[one.departmentName ?? ''] ??= 0;
  return rows;
}

// APEX page 1 "Home": KPI cards and five charts. Page 10 (Employee Drill Down) opens over it.
export default function HomePage() {
  const byDepartment = useQuery({ queryKey: dashboardKeys.employeesByDepartment, queryFn: ({ signal }) => fetchEmployeesByDepartment(signal) });
  const byHireYear = useQuery({ queryKey: dashboardKeys.employeesByHireYear, queryFn: ({ signal }) => fetchEmployeesByHireYear(signal) });
  const byJob = useQuery({ queryKey: dashboardKeys.employeesByJob, queryFn: ({ signal }) => fetchEmployeesByJob(signal) });
  const salaryGrowth = useQuery({ queryKey: dashboardKeys.salaryGrowth, queryFn: ({ signal }) => fetchSalaryGrowth(signal) });
  const salaryDistribution = useQuery({ queryKey: dashboardKeys.salaryDistribution, queryFn: ({ signal }) => fetchSalaryDistribution(signal) });

  return (
    <>
      <PageHeader title="Home" />
      <KpiCards />

      <Box sx={{ mt: 2, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(3, minmax(0, 1fr))' } }}>
        <ChartRegion title="Employees Distribution by Department" query={byDepartment}>
          {(rows) => (
            <>
              <SliceChart
                donut
                otherThreshold={0.04}
                label="Departments"
                slices={rows.map((row) => ({
                  key: String(row.departmentId),
                  label: row.departmentName ?? '',
                  value: row.totalEmployees ?? 0,
                  to: `/drill-down?departmentId=${row.departmentId}`,
                }))}
              />
              <ChartDataTable
                caption="Employees Distribution by Department"
                rows={rows}
                columns={[
                  { header: 'Department', value: (row) => row.departmentName },
                  { header: 'Employees', value: (row) => row.totalEmployees },
                ]}
              />
            </>
          )}
        </ChartRegion>

        <ChartRegion title="Employees by Hire Date" query={byHireYear}>
          {(rows) => (
            <>
              <ChartFrame>
                {(width, height) => (
                  <AreaChart width={width} height={height} data={rows} margin={{ top: 8, right: 16, bottom: 16, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -8 }} />
                    <YAxis allowDecimals={false} tickFormatter={integer} />
                    <Tooltip formatter={integer} />
                    <Area type="linear" dataKey="totalEmployees" name="Employees" stroke={chartColor(0)} fill={chartColor(0)} fillOpacity={0.5} isAnimationActive={false} />
                  </AreaChart>
                )}
              </ChartFrame>
              <ChartDataTable
                caption="Employees by Hire Date"
                rows={rows}
                columns={[
                  { header: 'Year', value: (row) => row.year },
                  { header: 'Employees', value: (row) => row.totalEmployees },
                ]}
              />
            </>
          )}
        </ChartRegion>

        <ChartRegion title="Employees Distribution by Job Title" query={byJob}>
          {(rows) => (
            <>
              <SliceChart
                otherThreshold={0.05}
                label="Job titles"
                slices={rows.map((row) => ({
                  key: String(row.jobId),
                  label: row.jobTitle ?? '',
                  value: row.totalEmployees ?? 0,
                  to: `/drill-down?jobId=${encodeURIComponent(row.jobId ?? '')}`,
                }))}
              />
              <ChartDataTable
                caption="Employees Distribution by Job Title"
                rows={rows}
                columns={[
                  { header: 'Job Title', value: (row) => row.jobTitle },
                  { header: 'Employees', value: (row) => row.totalEmployees },
                ]}
              />
            </>
          )}
        </ChartRegion>
      </Box>

      <Box sx={{ mt: 2, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' } }}>
        {/* the region name of the export ends with a space */}
        <ChartRegion title="Salary Growth Over the Years by Department " query={salaryGrowth}>
          {(series) => {
            const rows = salaryGrowthRows(series);
            return (
              <>
                <ChartFrame>
                  {(width, height) => (
                    <AreaChart width={width} height={height} data={rows} margin={{ top: 8, right: 16, bottom: 16, left: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -8 }} />
                      <YAxis tickFormatter={integer} />
                      <Tooltip formatter={integer} />
                      <Legend verticalAlign="top" />
                      {series.map((one, index) => (
                        <Area
                          key={one.departmentId}
                          type="linear"
                          stackId="salary"
                          dataKey={one.departmentName ?? ''}
                          stroke={chartColor(index)}
                          fill={chartColor(index)}
                          fillOpacity={0.6}
                          isAnimationActive={false}
                        />
                      ))}
                    </AreaChart>
                  )}
                </ChartFrame>
                <ChartDataTable
                  caption="Salary Growth Over the Years by Department"
                  rows={rows}
                  columns={[
                    { header: 'Year', value: (row) => row.year },
                    ...series.map((one) => ({ header: one.departmentName ?? '', value: (row: Record<string, number>) => row[one.departmentName ?? ''] })),
                  ]}
                />
              </>
            );
          }}
        </ChartRegion>

        <ChartRegion title="Salary Distribution by Department" query={salaryDistribution}>
          {(rows) => (
            <>
              <ChartFrame>
                {(width, height) => (
                  <BarChart
                    layout="vertical"
                    width={width}
                    height={height}
                    data={rows.map((row) => ({ departmentName: row.departmentName, range: [row.minSalary ?? 0, row.maxSalary ?? 0] }))}
                    margin={{ top: 8, right: 16, bottom: 16, left: 16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={integer} label={{ value: 'Salary ($)', position: 'insideBottom', offset: -8 }} />
                    <YAxis type="category" dataKey="departmentName" width={110} />
                    <Tooltip formatter={(value: number | number[]) => (Array.isArray(value) ? value.map(integer).join(' - ') : integer(value))} />
                    <Bar dataKey="range" name="Salary Distribution" fill={chartColor(0)} isAnimationActive={false} />
                  </BarChart>
                )}
              </ChartFrame>
              <ChartDataTable
                caption="Salary Distribution by Department"
                rows={rows}
                columns={[
                  { header: 'Department', value: (row) => row.departmentName },
                  { header: 'Low', value: (row) => row.minSalary },
                  { header: 'High', value: (row) => row.maxSalary },
                ]}
              />
            </>
          )}
        </ChartRegion>
      </Box>

      <Outlet />
    </>
  );
}
