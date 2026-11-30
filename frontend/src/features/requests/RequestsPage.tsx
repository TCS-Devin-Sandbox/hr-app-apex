import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import { useAuth } from '../../auth';
import { DataTable, type DataTableColumn, type DataTableFilter } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { formatIsoDate, formatSince } from '../../lib/format';
import { fetchRequests, requestKeys, type RequestRow } from './api';

/** Values of REQUESTS.STATUS (DISCOVERY 12.2). */
export const REQUEST_STATUSES = ['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected'] as const;

// "Primary Report" of page 15: REQUEST_ID, STATUS, EMPLOYEE_ID, REASON, Days, START_DATE, END_DATE, UPDATED (CREATED hidden).
const columns: DataTableColumn<RequestRow>[] = [
  { field: 'requestId', header: 'Request ID', sortable: true },
  { field: 'status', header: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
  { field: 'employeeName', header: 'Employee', sortable: true },
  { field: 'reason', header: 'Reason', sortable: true },
  { field: 'days', header: 'Days', align: 'right' },
  { field: 'startDate', header: 'Start Date', sortable: true, render: (row) => formatIsoDate(row.startDate) },
  { field: 'endDate', header: 'End Date', sortable: true, render: (row) => formatIsoDate(row.endDate) },
  { field: 'updated', header: 'Updated', sortable: true, render: (row) => formatSince(row.updated) },
];

const filterDefs: DataTableFilter[] = [
  { name: 'status', label: 'Status', type: 'select', options: REQUEST_STATUSES.map((status) => ({ value: status, label: status })) },
  { name: 'employeeId', label: 'Employee', type: 'select', lov: 'employees' },
  { name: 'reason', label: 'Reason', type: 'select', lov: 'request-reasons' },
  { name: 'startDateFrom', label: 'Start Date from', type: 'date' },
  { name: 'startDateTo', label: 'Start Date to', type: 'date' },
];

/** APEX page 15 — Requests: every request of every employee (no owner filter, DISCOVERY S2). */
export default function RequestsPage() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { can } = useAuth();
  // the table state lives in the query string; keep it while the form dialog is open
  const open = (path: string) => navigate({ pathname: path, search });

  return (
    <>
      <PageHeader title="Requests" />
      <DataTable<RequestRow>
        label="Requests"
        queryKey={requestKeys.list}
        fetchPage={fetchRequests}
        columns={columns}
        getRowId={(row) => row.requestId!}
        filterDefs={filterDefs}
        defaultSort={[{ field: 'requestId', direction: 'desc' }]}
        syncUrl
        csvFileName="requests.csv"
        onRowClick={(row) => open(`/requests/${row.requestId}`)}
        toolbar={
          can('requests.edit') && (
            <Button variant="contained" onClick={() => open('/requests/new')}>
              Create
            </Button>
          )
        }
      />
      <Outlet />
    </>
  );
}
