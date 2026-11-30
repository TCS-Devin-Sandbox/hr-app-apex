import { useMemo, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { SortItem } from '../../api';
import { DataTable, type DataTableColumn, type DataTableFilter } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { formatSince } from '../../lib/format';
import { fetchWorkflows, workflowKeys, type Workflow } from './api';
import { INITIATED_RANGES, initiatedFilters } from './ranges';

type SortBy = 'CREATED_ON' | 'LAST_UPDATED_ON';

// P18_SORT_BY, default LAST_UPDATED_ON
const SORTS: Record<SortBy, SortItem[]> = {
  CREATED_ON: [{ field: 'createdOn', direction: 'desc' }],
  LAST_UPDATED_ON: [{ field: 'lastUpdatedOn', direction: 'desc' }],
};

const filterDefs: DataTableFilter[] = [
  { name: 'state', label: 'State', type: 'select', lov: 'workflow-states' },
  { name: 'initiator', label: 'Initiator', type: 'text' },
  { name: 'requestId', label: 'Request ID', type: 'number' },
];

/** APEX page 18 — Workflows (workflow console, ADMIN only). */
export default function WorkflowsPage() {
  const { search } = useLocation();
  const [sortBy, setSortBy] = useState<SortBy>('LAST_UPDATED_ON');
  const [initiated, setInitiated] = useState('');
  const filters = useMemo(() => initiatedFilters(INITIATED_RANGES.find((r) => r.label === initiated)), [initiated]);

  const columns: DataTableColumn<Workflow>[] = [
    {
      field: 'title',
      header: 'Workflow',
      sortable: true,
      render: (workflow) => (
        <>
          <Link component={RouterLink} to={{ pathname: `/workflows/${workflow.workflowId}`, search }} underline="hover" fontWeight={600}>
            {workflow.title}
          </Link>
          <Typography variant="caption" color="text.secondary" component="div">
            <strong>{workflow.workflowDefName}</strong>
          </Typography>
        </>
      ),
    },
    { field: 'state', header: 'State', sortable: true, render: (workflow) => <StatusBadge status={workflow.state} /> },
    { field: 'initiator', header: 'Initiator', sortable: true },
    { field: 'requestId', header: 'Request ID', sortable: true, align: 'right' },
    { field: 'createdOn', header: 'Initiated', sortable: true, render: (workflow) => formatSince(workflow.createdOn) },
    { field: 'lastUpdatedOn', header: 'Last Update', sortable: true, render: (workflow) => formatSince(workflow.lastUpdatedOn) },
  ];

  return (
    <>
      <PageHeader title="Workflows" />
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 1.5 }}>
        <TextField select size="small" label="Initiated" value={initiated} onChange={(event) => setInitiated(event.target.value)} sx={{ width: 180 }}>
          <MenuItem value="">
            <em>All</em>
          </MenuItem>
          {INITIATED_RANGES.map((range) => (
            <MenuItem key={range.label} value={range.label}>
              {range.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="Sort By" value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)} sx={{ width: 180 }}>
          <MenuItem value="CREATED_ON">Create Date</MenuItem>
          <MenuItem value="LAST_UPDATED_ON">Last Update</MenuItem>
        </TextField>
      </Stack>
      <DataTable<Workflow>
        label="Workflows"
        queryKey={workflowKeys.list}
        fetchPage={fetchWorkflows}
        columns={columns}
        getRowId={(workflow) => workflow.workflowId!}
        filterDefs={filterDefs}
        filters={filters}
        defaultSort={SORTS[sortBy]}
        syncUrl
        csvFileName="workflows.csv"
      />
      <Outlet />
    </>
  );
}
