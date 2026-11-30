import { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import type { ListQuery } from '../../api';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { formatIsoDate } from '../../lib/format';
import { fetchCurrentEmployees, fetchJobs, fetchPastEmployees, jobKeys, type CurrentEmployee, type Job, type PastEmployee } from './api';
import { formatSalary } from './format';

const CURRENT_COLUMNS: DataTableColumn<CurrentEmployee>[] = [
  { field: 'employeeId', header: 'Employee ID', sortable: true },
  { field: 'firstName', header: 'First Name', sortable: true },
  { field: 'lastName', header: 'Last Name', sortable: true },
  { field: 'email', header: 'Email', sortable: true },
  { field: 'salary', header: 'Salary', sortable: true, align: 'right', render: (row) => formatSalary(row.salary) },
  { field: 'hireDate', header: 'Hire Date', sortable: true, render: (row) => formatIsoDate(row.hireDate) },
];

const PAST_COLUMNS: DataTableColumn<PastEmployee>[] = [
  { field: 'employeeId', header: 'Employee ID', sortable: true },
  { field: 'firstName', header: 'First Name', sortable: true },
  { field: 'lastName', header: 'Last Name', sortable: true },
  { field: 'email', header: 'Email', sortable: true },
  { field: 'startDate', header: 'Start Date', sortable: true, render: (row) => formatIsoDate(row.startDate) },
  { field: 'endDate', header: 'End Date', sortable: true, render: (row) => formatIsoDate(row.endDate) },
];

/**
 * APEX page 8, Job Titles: read-only master grid (10 rows per page, first row selected) with the
 * detail grids Current Employees and Past Employees of the selected job as tabs.
 */
export default function JobsPage() {
  const [selected, setSelected] = useState<Job | null>(null);
  const [tab, setTab] = useState(0);

  // "select first row": the first row of the page that arrives is selected unless the selection is on it
  const fetchPage = useCallback(async (query: ListQuery, signal?: AbortSignal) => {
    const page = await fetchJobs(query, signal);
    setSelected((current) => page.content.find((job) => job.jobId === current?.jobId) ?? page.content[0] ?? null);
    return page;
  }, []);

  const selectedId = selected?.jobId ?? null;
  const columns: DataTableColumn<Job>[] = [
    {
      field: 'jobTitle',
      header: 'Job Title',
      sortable: true,
      render: (row) => (
        <Box component="span" aria-current={row.jobId === selectedId ? 'true' : undefined} sx={{ fontWeight: row.jobId === selectedId ? 700 : undefined }}>
          {row.jobTitle}
        </Box>
      ),
    },
    { field: 'jobId', header: 'Job Code', sortable: true },
    { field: 'currentEmployees', header: 'Current Employees', sortable: true, align: 'right' },
    { field: 'pastEmployees', header: 'Past Employees', sortable: true, align: 'right' },
    { field: 'minSalary', header: 'Min Salary', sortable: true, align: 'right', render: (row) => formatSalary(row.minSalary) },
    { field: 'avgSalary', header: 'Avg Salary', sortable: true, align: 'right', render: (row) => formatSalary(row.avgSalary) },
    { field: 'maxSalary', header: 'Max Salary', sortable: true, align: 'right', render: (row) => formatSalary(row.maxSalary) },
  ];

  return (
    <>
      <PageHeader title="Job Titles" />
      <DataTable<Job>
        label="Job Titles"
        queryKey={jobKeys.list}
        fetchPage={fetchPage}
        getRowId={(row) => row.jobId!}
        columns={columns}
        defaultPageSize={10}
        csvFileName="job-titles.csv"
        onRowClick={setSelected}
      />
      <Paper variant="outlined" sx={{ mt: 2 }}>
        <Tabs value={tab} onChange={(_event, value: number) => setTab(value)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Current Employees" />
          <Tab label="Past Employees" />
        </Tabs>
        <Box sx={{ p: 2 }}>
          {selected?.jobId == null ? (
            <Typography color="text.secondary">No data found.</Typography>
          ) : (
            <>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                {selected.jobTitle}
              </Typography>
              {tab === 0 ? (
                <DataTable<CurrentEmployee>
                  key={`current-${selected.jobId}`}
                  label="Current Employees"
                  queryKey={jobKeys.currentEmployees(selected.jobId)}
                  fetchPage={(query, signal) => fetchCurrentEmployees(selected.jobId!, query, signal)}
                  getRowId={(row) => row.employeeId!}
                  columns={CURRENT_COLUMNS}
                  csvFileName="current-employees.csv"
                />
              ) : (
                <DataTable<PastEmployee>
                  key={`past-${selected.jobId}`}
                  label="Past Employees"
                  queryKey={jobKeys.pastEmployees(selected.jobId)}
                  fetchPage={(query, signal) => fetchPastEmployees(selected.jobId!, query, signal)}
                  // an employee can have several history rows of one job
                  getRowId={(row) => `${row.employeeId}-${row.startDate}`}
                  columns={PAST_COLUMNS}
                  csvFileName="past-employees.csv"
                />
              )}
            </>
          )}
        </Box>
      </Paper>
    </>
  );
}
