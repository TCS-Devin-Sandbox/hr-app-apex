import { useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import { Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeader } from '../../components/PageHeader';
import { formatNumber } from '../../lib/format';
import { chartKeys, fetchChartAverageSalaryByJob, fetchChartEmployeesByJob, fetchChartSalaryRangeByJob } from './api';
import { ChartDataTable, ChartFrame, ChartRegion, SliceChart, chartColor } from './chartParts';

const integer = (value: number) => formatNumber(value, 0);
const JOB_AXIS_WIDTH = 190;
const BAR_ROW_HEIGHT = 26;

// APEX page 9 "Charts" (f101 only): four charts about job titles, no links.
export default function ChartsPage() {
  const employeesByJob = useQuery({ queryKey: chartKeys.employeesByJob, queryFn: ({ signal }) => fetchChartEmployeesByJob(signal) });
  const averageSalary = useQuery({ queryKey: chartKeys.averageSalaryByJob, queryFn: ({ signal }) => fetchChartAverageSalaryByJob(signal) });
  // regions 30 and 40 share one query in the export
  const salaryRange = useQuery({ queryKey: chartKeys.salaryRangeByJob, queryFn: ({ signal }) => fetchChartSalaryRangeByJob(signal) });

  return (
    <>
      <PageHeader title="Charts" />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' } }}>
        <ChartRegion title="Percentage of Employees by Job Title" query={employeesByJob}>
          {(rows) => (
            <>
              <SliceChart
                otherThreshold={0.04}
                label="Job titles"
                slices={rows.map((row) => ({ key: row.jobTitle ?? '', label: row.jobTitle ?? '', value: row.employeeCount ?? 0 }))}
              />
              <ChartDataTable
                caption="Percentage of Employees by Job Title"
                rows={rows}
                columns={[
                  { header: 'Job Title', value: (row) => row.jobTitle },
                  { header: 'Employee Count', value: (row) => row.employeeCount },
                ]}
              />
            </>
          )}
        </ChartRegion>

        <ChartRegion title="Average Salary by Job Title" query={averageSalary}>
          {(rows) => (
            <>
              <ChartFrame height={Math.max(300, rows.length * BAR_ROW_HEIGHT + 40)}>
                {(width, height) => (
                  <BarChart layout="vertical" width={width} height={height} data={rows} margin={{ top: 8, right: 56, bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={integer} />
                    <YAxis type="category" dataKey="jobTitle" width={JOB_AXIS_WIDTH} interval={0} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={integer} />
                    <Bar dataKey="averageSalary" name="Average Salary" fill={chartColor(0)} isAnimationActive={false}>
                      <LabelList dataKey="averageSalary" position="right" formatter={integer} fontSize={12} />
                    </Bar>
                  </BarChart>
                )}
              </ChartFrame>
              <ChartDataTable
                caption="Average Salary by Job Title"
                rows={rows}
                columns={[
                  { header: 'Job Title', value: (row) => row.jobTitle },
                  { header: 'Average Salary', value: (row) => (row.averageSalary == null ? '' : integer(row.averageSalary)) },
                ]}
              />
            </>
          )}
        </ChartRegion>

        <ChartRegion title="Salary Range for Each Job" query={salaryRange}>
          {(rows) => (
            <>
              <ChartFrame height={380}>
                {(width, height) => (
                  <LineChart width={width} height={height} data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="jobTitle" interval={0} angle={-45} textAnchor="end" height={130} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={integer} />
                    <Tooltip formatter={integer} />
                    <Legend verticalAlign="top" />
                    <Line type="linear" dataKey="minSalary" name="Min" stroke={chartColor(0)} isAnimationActive={false} />
                    <Line type="linear" dataKey="maxSalary" name="Max" stroke={chartColor(7)} isAnimationActive={false} />
                  </LineChart>
                )}
              </ChartFrame>
              <ChartDataTable
                caption="Salary Range for Each Job"
                rows={rows}
                columns={[
                  { header: 'Job Title', value: (row) => row.jobTitle },
                  { header: 'Min', value: (row) => row.minSalary },
                  { header: 'Max', value: (row) => row.maxSalary },
                ]}
              />
            </>
          )}
        </ChartRegion>

        <ChartRegion title="Minimum and Maximum Salary for Each Job Title" query={salaryRange}>
          {(rows) => (
            <>
              <ChartFrame height={Math.max(300, rows.length * BAR_ROW_HEIGHT + 40)}>
                {(width, height) => (
                  <BarChart
                    layout="vertical"
                    width={width}
                    height={height}
                    data={rows.map((row) => ({ jobTitle: row.jobTitle, range: [row.minSalary ?? 0, row.maxSalary ?? 0] }))}
                    margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={integer} />
                    <YAxis type="category" dataKey="jobTitle" width={JOB_AXIS_WIDTH} interval={0} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value: number | number[]) => (Array.isArray(value) ? value.map(integer).join(' - ') : integer(value))} />
                    <Bar dataKey="range" name="Minimum and Maximum Salary for Each Job Title" fill={chartColor(0)} isAnimationActive={false} />
                  </BarChart>
                )}
              </ChartFrame>
              <ChartDataTable
                caption="Minimum and Maximum Salary for Each Job Title"
                rows={rows}
                columns={[
                  { header: 'Job Title', value: (row) => row.jobTitle },
                  { header: 'Low', value: (row) => row.minSalary },
                  { header: 'High', value: (row) => row.maxSalary },
                ]}
              />
            </>
          )}
        </ChartRegion>
      </Box>
    </>
  );
}
