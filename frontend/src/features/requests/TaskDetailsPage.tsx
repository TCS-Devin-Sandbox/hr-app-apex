import { useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { isApiError } from '../../api';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { FormDialog, FormDrawer, FormSelect, FormTextField, LovSelect, ServerErrorAlert, applyServerErrors } from '../../components/form';
import { LoadingState } from '../../components/LoadingState';
import { useNotify } from '../../components/Notifications';
import { StatusBadge, statusLabel } from '../../components/StatusBadge';
import { formatSince } from '../../lib/format';
import {
  addTaskComment,
  delegateTask,
  fetchTask,
  fetchTaskComments,
  fetchTaskDelegates,
  fetchTaskHistory,
  requestKeys,
  runTaskAction,
  setTaskDueDate,
  setTaskPriority,
  taskKeys,
  workflowKeys,
  type Task,
  type TaskActionResult,
  type TaskOperation,
} from './api';
import {
  commentSchema,
  delegateSchema,
  dueDateSchema,
  prioritySchema,
  type CommentFormValues,
  type DelegateFormValues,
  type DueDateFormValues,
  type PriorityFormValues,
} from './schemas';
import { taskBadge } from './TasksPage';

type Popup = 'delegate' | 'priority' | 'due' | 'cancel' | null;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section" aria-label={title}>
      <Typography component="h3" variant="subtitle1" fontWeight={600} gutterBottom>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function Pairs({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', columnGap: 2, rowGap: 0.5, m: 0 }}>
      {rows.map(([label, value]) => (
        <Box key={label} sx={{ display: 'contents' }}>
          <Typography component="dt" variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0 }}>
            {value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

interface PopupProps {
  task: Task;
  onClose: () => void;
  /** runs the call; resolves when it succeeded */
  onDone: (result: TaskActionResult) => Promise<void>;
}

function DelegatePopup({ task, onClose, onDone }: PopupProps) {
  const taskId = task.taskId!;
  const [serverError, setServerError] = useState<string | null>(null);
  const delegates = useQuery({ queryKey: taskKeys.delegates(taskId), queryFn: ({ signal }) => fetchTaskDelegates(taskId, signal) });
  const form = useForm<DelegateFormValues>({ resolver: zodResolver(delegateSchema), defaultValues: { newOwner: null as unknown as string } });
  const submit = form.handleSubmit(async ({ newOwner }) => {
    setServerError(null);
    try {
      await onDone(await delegateTask(taskId, newOwner));
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['newOwner']));
    }
  });
  return (
    <FormDialog
      title="Delegate"
      maxWidth="xs"
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={form.formState.isSubmitting}>
            Delegate
          </Button>
        </>
      }
    >
      <ServerErrorAlert message={serverError} />
      <FormSelect
        control={form.control}
        name="newOwner"
        label="New Owner"
        loading={delegates.isLoading}
        options={(delegates.data ?? []).map((d) => ({ value: d.value ?? '', label: d.display ?? d.value ?? '' }))}
        helperText={delegates.isError ? 'The list of values could not be loaded' : undefined}
      />
    </FormDialog>
  );
}

function PriorityPopup({ task, onClose, onDone }: PopupProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<PriorityFormValues>({ resolver: zodResolver(prioritySchema), defaultValues: { priority: task.priority ?? (null as unknown as number) } });
  const submit = form.handleSubmit(async ({ priority }) => {
    setServerError(null);
    try {
      await onDone(await setTaskPriority(task.taskId!, priority));
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['priority']));
    }
  });
  return (
    <FormDialog
      title="Change Priority"
      maxWidth="xs"
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={form.formState.isSubmitting}>
            Change Priority
          </Button>
        </>
      }
    >
      <ServerErrorAlert message={serverError} />
      <LovSelect control={form.control} name="priority" label="New Priority" lov="task-priorities" />
    </FormDialog>
  );
}

function DueDatePopup({ task, onClose, onDone }: PopupProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<DueDateFormValues>({ resolver: zodResolver(dueDateSchema), defaultValues: { dueOn: task.dueOn?.slice(0, 16) ?? '' } });
  const submit = form.handleSubmit(async ({ dueOn }) => {
    setServerError(null);
    try {
      await onDone(await setTaskDueDate(task.taskId!, dueOn === '' ? null : dueOn.length === 16 ? `${dueOn}:00` : dueOn));
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['dueOn']));
    }
  });
  return (
    <FormDialog
      title="Change Due Date"
      maxWidth="xs"
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={() => form.setValue('dueOn', '')}>Clear</Button>
          <Button type="submit" variant="contained" disabled={form.formState.isSubmitting}>
            Change Due Date
          </Button>
        </>
      }
    >
      <ServerErrorAlert message={serverError} />
      <FormTextField control={form.control} name="dueOn" label="New Due Date" type="datetime-local" slotProps={{ inputLabel: { shrink: true }, htmlInput: { step: 300 } }} />
    </FormDialog>
  );
}

function Comments({ task }: { task: Task }) {
  const taskId = task.taskId!;
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const comments = useQuery({ queryKey: taskKeys.comments(taskId), queryFn: ({ signal }) => fetchTaskComments(taskId, signal) });
  const form = useForm<CommentFormValues>({ resolver: zodResolver(commentSchema), defaultValues: { text: '' } });
  const canComment = task.allowedOperations?.includes('COMMENT') ?? false;

  const add = async () => {
    // "Add Comment" does nothing while the text is empty (client condition of the dynamic action)
    if (form.getValues('text').trim() === '') return;
    await form.handleSubmit(async ({ text }) => {
      setServerError(null);
      try {
        await addTaskComment(taskId, text);
        form.reset({ text: '' });
        form.setFocus('text');
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: taskKeys.comments(taskId) }),
          queryClient.invalidateQueries({ queryKey: taskKeys.history(taskId) }),
        ]);
      } catch (error) {
        setServerError(applyServerErrors(error, form.setError, ['text']));
      }
    })();
  };

  return (
    <Section title="Comments">
      {canComment && (
        <Stack spacing={1} sx={{ mb: 1.5 }}>
          <ServerErrorAlert message={serverError} />
          <FormTextField control={form.control} name="text" label="Comment" multiline minRows={2} />
          <Box>
            <Button variant="outlined" size="small" onClick={() => void add()} disabled={form.formState.isSubmitting}>
              Add Comment
            </Button>
          </Box>
        </Stack>
      )}
      {comments.isError && <ErrorState error={comments.error} onRetry={() => void comments.refetch()} />}
      {comments.data?.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No comments.
        </Typography>
      )}
      <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }} aria-label="Comments">
        {comments.data?.map((comment) => (
          <Stack component="li" key={comment.commentId} direction="row" spacing={1.5}>
            <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>{(comment.createdBy ?? '?').slice(0, 2).toUpperCase()}</Avatar>
            <Box>
              <Typography variant="body2">
                <strong>{comment.createdBy}</strong>{' '}
                <Typography component="span" variant="caption" color="text.secondary">
                  {formatSince(comment.createdOn)}
                </Typography>
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {comment.text}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Section>
  );
}

function History({ taskId }: { taskId: number }) {
  const history = useQuery({ queryKey: taskKeys.history(taskId), queryFn: ({ signal }) => fetchTaskHistory(taskId, signal) });
  return (
    <Accordion variant="outlined" disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography component="h3" variant="subtitle1" fontWeight={600}>
          History
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {history.isError && <ErrorState error={history.error} onRetry={() => void history.refetch()} />}
        <Table size="small" aria-label="History">
          <TableHead>
            <TableRow>
              <TableCell>Event</TableCell>
              <TableCell>When</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Message</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {history.data?.map((row) => (
              <TableRow key={row.historyId}>
                <TableCell>{row.eventType}</TableCell>
                <TableCell>{formatSince(row.eventTimestamp)}</TableCell>
                <TableCell>{row.eventCreator}</TableCell>
                <TableCell>{row.displayMsg}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AccordionDetails>
    </Accordion>
  );
}

/**
 * APEX page 7 — Task Details (drawer over /tasks, MANAGER and above). Buttons follow the task's
 * `allowedOperations` (the replacement of `apex_approval.is_allowed`). Approve, Reject, Release, Delegate
 * and Cancel Task close the drawer with their success message; Claim and the priority / due date changes
 * keep it open and reload it.
 */
export default function TaskDetailsPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [popup, setPopup] = useState<Popup>(null);

  const close = () => navigate({ pathname: '/tasks', search });

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: taskKeys.one(id),
    queryFn: ({ signal }) => fetchTask(id, signal),
    enabled: Number.isFinite(id),
  });
  const task = data?.task;
  const allowed = (operation: TaskOperation) => task?.allowedOperations?.includes(operation) ?? false;

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: taskKeys.list }),
      queryClient.invalidateQueries({ queryKey: requestKeys.list }),
      queryClient.invalidateQueries({ queryKey: workflowKeys.list }),
    ]);

  /** after a successful action: show its message, reload, and close the drawer or keep it open */
  const done = async (result: TaskActionResult | undefined, fallback: string | null, closeDrawer: boolean) => {
    setPopup(null);
    const message = result?.message ?? fallback;
    if (message) notify.success(message);
    if (closeDrawer) close();
    await refresh();
  };

  const action = useMutation({
    mutationFn: (name: 'claim' | 'release' | 'approve' | 'reject' | 'cancel') => runTaskAction(id, name),
    onSuccess: (result, name) =>
      // Claim has no success message and keeps the drawer open (DISCOVERY p07)
      name === 'claim' ? done(undefined, null, false) : done(result, null, true),
    onError: (failure) => {
      setPopup(null);
      notify.error(failure);
    },
  });

  let body: ReactNode;
  if (!Number.isFinite(id) || (isApiError(error) && error.isNotFound)) {
    body = <Alert severity="info">The task does not exist.</Alert>;
  } else if (error) {
    body = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (isLoading || !task) {
    body = <LoadingState />;
  } else {
    const editButtons: [TaskOperation, string, () => void][] = [
      ['RELEASE', 'Release', () => action.mutate('release')],
      ['DELEGATE', 'Delegate', () => setPopup('delegate')],
      ['SET_PRIORITY', 'Change Priority', () => setPopup('priority')],
      ['SET_DUE_DATE', 'Change Due Date', () => setPopup('due')],
      ['CANCEL', 'Cancel Task', () => setPopup('cancel')],
    ];
    const visible = editButtons.filter(([operation]) => allowed(operation));
    body = (
      <>
        <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
          <Typography component="h3" variant="h6">
            {task.subject}
          </Typography>
          <StatusBadge status={taskBadge(task)} size="medium" />
        </Stack>
        <Section title="Overview">
          <Pairs
            rows={[
              ['Category', task.taskDefName],
              ['Initiated', formatSince(task.createdOn)],
              ['Initiator', task.initiator],
              ['Owner', task.actualOwner],
              ['Priority', task.priorityLabel ?? task.priority],
              ['Due', formatSince(task.dueOn)],
              ['Outcome', task.outcome ? statusLabel(task.outcome) : ''],
            ]}
          />
        </Section>
        {visible.length > 0 && (
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" role="group" aria-label="Edit Task">
            {visible.map(([operation, label, onClick]) => (
              <Button key={operation} size="small" variant="outlined" color={operation === 'CANCEL' ? 'error' : 'primary'} disabled={action.isPending} onClick={onClick}>
                {label}
              </Button>
            ))}
          </Stack>
        )}
        <Divider />
        <Section title="Details">
          <Pairs rows={(data?.parameters ?? []).map((parameter) => [parameter.label ?? parameter.staticId ?? '', parameter.value])} />
        </Section>
        <Divider />
        <Comments task={task} />
        <History taskId={id} />
      </>
    );
  }

  const actions = (
    <>
      <Button onClick={close}>Cancel</Button>
      <Box sx={{ flex: 1 }} />
      {allowed('CLAIM') && (
        <Button variant="contained" disabled={action.isPending} onClick={() => action.mutate('claim')}>
          Claim Task
        </Button>
      )}
      {allowed('REJECT') && (
        <Button variant="outlined" color="error" disabled={action.isPending} onClick={() => action.mutate('reject')}>
          Reject
        </Button>
      )}
      {allowed('APPROVE') && (
        <Button variant="contained" color="success" disabled={action.isPending} onClick={() => action.mutate('approve')}>
          Approve
        </Button>
      )}
    </>
  );

  return (
    <>
      <FormDrawer title="Task Details" onClose={close} actions={actions}>
        {body}
      </FormDrawer>
      {task && popup === 'delegate' && <DelegatePopup task={task} onClose={() => setPopup(null)} onDone={(result) => done(result, null, true)} />}
      {task && popup === 'priority' && <PriorityPopup task={task} onClose={() => setPopup(null)} onDone={(result) => done(result, 'Task priority changed', false)} />}
      {task && popup === 'due' && <DueDatePopup task={task} onClose={() => setPopup(null)} onDone={(result) => done(result, 'Task due date updated', false)} />}
      <ConfirmDialog
        open={popup === 'cancel'}
        title="Cancel Task"
        message={
          <>
            Do you really want to cancel this task?
            <br />
            This will mark the task as no longer needed.
          </>
        }
        confirmLabel="Cancel Task"
        cancelLabel="Close"
        busy={action.isPending}
        onConfirm={() => action.mutate('cancel')}
        onCancel={() => setPopup(null)}
      />
    </>
  );
}
