import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { SortItem } from '../../api';
import { useAuth } from '../../auth';
import { DataTable, type DataTableColumn, type DataTableFilter } from '../../components/DataTable';
import { useNotify } from '../../components/Notifications';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { formatSince } from '../../lib/format';
import { fetchTasks, requestKeys, runTaskAction, taskKeys, workflowKeys, type Task, type TaskAction } from './api';
import { DUE_RANGES, INITIATED_RANGES, dueFilters, initiatedFilters } from './ranges';

type SortBy = 'DUE_ON' | 'CREATED_ON';

// P21_SORT_BY: DUE_ON = "priority asc, due_on asc nulls last" (the endpoint's default sort), CREATED_ON = "created_on desc"
const SORTS: Record<SortBy, SortItem[] | undefined> = {
  DUE_ON: undefined,
  CREATED_ON: [{ field: 'createdOn', direction: 'desc' }],
};

const MESSAGES: Partial<Record<TaskAction, string>> = { claim: 'Task claimed', approve: 'Task approved', reject: 'Task rejected' };

const filterDefs: DataTableFilter[] = [
  { name: 'state', label: 'State', type: 'select', lov: 'task-states' },
  { name: 'priority', label: 'Priority', type: 'select', lov: 'task-priorities' },
  { name: 'outcome', label: 'Outcome', type: 'select', options: [{ value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }] },
  { name: 'initiator', label: 'Initiator', type: 'text' },
];

/** Badge of a task: the outcome once completed, otherwise the state. */
export function taskBadge(task: Task): string | null | undefined {
  return task.state === 'COMPLETED' && task.outcome ? task.outcome : task.state;
}

/** Subtitle of the task card of page 21: category, initiator, due and priority hints while the task is open. */
function TaskSubtitle({ task }: { task: Task }) {
  const open = !task.completed;
  const overdue = open && task.dueOn != null && new Date(task.dueOn).getTime() < Date.now() + 24 * 3600_000;
  return (
    <Typography variant="caption" color="text.secondary" component="div">
      <strong>{task.taskDefName}</strong>
      {task.initiator && <> · Initiated by {task.initiator}</>}
      {open && task.dueOn && (
        <>
          {' · '}
          <Typography variant="caption" component="span" color={overdue ? 'error' : undefined}>
            Due {formatSince(task.dueOn)}
          </Typography>
        </>
      )}
      {open && (task.priority === 1 || task.priority === 2) && (
        <>
          {' · '}
          <Typography variant="caption" component="span" color="error" fontWeight={task.priority === 1 ? 700 : undefined}>
            {task.priority === 1 ? 'Urgent' : 'High priority'}
          </Typography>
        </>
      )}
    </Typography>
  );
}

/**
 * APEX page 21 — Tasks (unified task list). The page is open to every role (DISCOVERY S6); the API
 * returns no tasks to an EMPLOYEE. Claim / Approve / Reject act directly from the list (auto-claim).
 */
export default function TasksPage() {
  const { can } = useAuth();
  const { search } = useLocation();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [sortBy, setSortBy] = useState<SortBy>('DUE_ON');
  const [due, setDue] = useState('');
  const [initiated, setInitiated] = useState('');
  const [showExpired, setShowExpired] = useState(false);
  const canAct = can('tasks.act');
  const canView = can('tasks.view');

  const filters = useMemo(
    () => ({ ...dueFilters(DUE_RANGES.find((r) => r.label === due)), ...initiatedFilters(INITIATED_RANGES.find((r) => r.label === initiated)) }),
    [due, initiated],
  );

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: taskKeys.list }),
      queryClient.invalidateQueries({ queryKey: requestKeys.list }),
      queryClient.invalidateQueries({ queryKey: workflowKeys.list }),
    ]);

  const act = useMutation({
    mutationFn: ({ task, action }: { task: Task; action: TaskAction }) => runTaskAction(task.taskId!, action),
    onSuccess: async (_result, { action }) => {
      const message = MESSAGES[action];
      if (message) notify.success(message);
      await refresh();
    },
    onError: (error) => notify.error(error),
  });

  const actionButton = (task: Task, action: TaskAction, label: string, color: 'primary' | 'success' | 'error') => (
    <Button size="small" variant="outlined" color={color} disabled={act.isPending} onClick={() => act.mutate({ task, action })} aria-label={`${label} task ${task.taskId}`}>
      {label}
    </Button>
  );

  const columns: DataTableColumn<Task>[] = [
    {
      field: 'subject',
      header: 'Task',
      sortable: true,
      render: (task) => (
        <>
          {canView ? (
            <Link component={RouterLink} to={{ pathname: `/tasks/${task.taskId}`, search }} underline="hover" fontWeight={600}>
              {task.subject}
            </Link>
          ) : (
            <strong>{task.subject}</strong>
          )}
          <TaskSubtitle task={task} />
        </>
      ),
    },
    { field: 'state', header: 'State', sortable: true, render: (task) => <StatusBadge status={taskBadge(task)} /> },
    { field: 'actualOwner', header: 'Owner', sortable: true },
    { field: 'priority', header: 'Priority', sortable: true, render: (task) => task.priorityLabel ?? task.priority, csvValue: (task) => task.priorityLabel },
    { field: 'dueOn', header: 'Due', sortable: true, render: (task) => formatSince(task.dueOn) },
    { field: 'createdOn', header: 'Initiated', sortable: true, render: (task) => formatSince(task.createdOn) },
    ...(canAct
      ? [
          {
            field: 'actions',
            header: 'Actions',
            // page 21: Claim while UNASSIGNED; Approve / Reject for every APPROVAL task whatever its state
            // (legacy quirk: an action the state does not allow comes back as an error of the API)
            render: (task: Task) => (
              <Stack direction="row" spacing={1}>
                {task.state === 'UNASSIGNED' && actionButton(task, 'claim', 'Claim', 'primary')}
                {task.taskType === 'APPROVAL' && actionButton(task, 'approve', 'Approve', 'success')}
                {task.taskType === 'APPROVAL' && actionButton(task, 'reject', 'Reject', 'error')}
              </Stack>
            ),
            csvValue: () => '',
          } satisfies DataTableColumn<Task>,
        ]
      : []),
  ];

  const select = (label: string, value: string, onChange: (value: string) => void, options: readonly string[], all?: boolean) => (
    <TextField select size="small" label={label} value={value} onChange={(event) => onChange(event.target.value)} sx={{ width: 180 }}>
      {all && (
        <MenuItem value="">
          <em>All</em>
        </MenuItem>
      )}
      {options.map((option) => (
        <MenuItem key={option} value={option}>
          {option === 'DUE_ON' ? 'Due Date' : option === 'CREATED_ON' ? 'Create Date' : option}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <>
      <PageHeader title="Tasks" />
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mb: 1.5 }}>
        {select('Due', due, setDue, DUE_RANGES.map((r) => r.label), true)}
        {select('Initiated', initiated, setInitiated, INITIATED_RANGES.map((r) => r.label), true)}
        {select('Sort by', sortBy, (value) => setSortBy(value as SortBy), ['DUE_ON', 'CREATED_ON'])}
        <FormControlLabel
          control={
            <Checkbox
              checked={showExpired}
              onChange={(event) => {
                // P21_SHOW_EXPIRED only refreshes the report; the legacy query never uses it (DISCOVERY p21 quirk)
                setShowExpired(event.target.checked);
                void queryClient.invalidateQueries({ queryKey: taskKeys.list });
              }}
            />
          }
          label="Show expired tasks"
        />
      </Stack>
      <DataTable<Task>
        label="Tasks"
        queryKey={taskKeys.list}
        fetchPage={fetchTasks}
        columns={columns}
        getRowId={(task) => task.taskId!}
        filterDefs={filterDefs}
        filters={filters}
        defaultSort={SORTS[sortBy]}
        syncUrl
        csvFileName="tasks.csv"
      />
      <Outlet />
    </>
  );
}
