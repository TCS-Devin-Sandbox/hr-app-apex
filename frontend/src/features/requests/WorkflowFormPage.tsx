import { useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { isApiError } from '../../api';
import { ErrorState } from '../../components/ErrorState';
import { FormDialog, FormDrawer, FormTextField, ServerErrorAlert, applyServerErrors } from '../../components/form';
import { LoadingState } from '../../components/LoadingState';
import { useNotify } from '../../components/Notifications';
import { StatusBadge } from '../../components/StatusBadge';
import { formatSince } from '../../lib/format';
import {
  fetchActivityAudit,
  fetchWorkflow,
  requestKeys,
  runWorkflowAction,
  taskKeys,
  updateWorkflowVariable,
  workflowKeys,
  type WorkflowAction,
  type WorkflowActivity,
  type WorkflowAudit,
  type WorkflowOperation,
  type WorkflowVariable,
} from './api';
import { variableSchema, type VariableFormValues } from './schemas';

const ACTIONS: { operation: WorkflowOperation; action: WorkflowAction; label: string; message: string; hot?: boolean }[] = [
  { operation: 'SUSPEND', action: 'suspend', label: 'Suspend', message: 'Workflow suspended' },
  { operation: 'RESUME', action: 'resume', label: 'Resume', message: 'Workflow resumed' },
  { operation: 'TERMINATE', action: 'terminate', label: 'Terminate', message: 'Workflow terminated' },
  { operation: 'RETRY', action: 'retry', label: 'Retry', message: 'Workflow retried', hot: true },
];

function Collapsible({ title, defaultExpanded, children }: { title: string; defaultExpanded?: boolean; children: ReactNode }) {
  return (
    <Accordion variant="outlined" disableGutters defaultExpanded={defaultExpanded}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography component="h3" variant="subtitle1" fontWeight={600}>
          {title}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  );
}

function AuditList({ rows, label }: { rows: WorkflowAudit[] | undefined; label: string }) {
  if (rows?.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No data found.
      </Typography>
    );
  }
  return (
    <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }} aria-label={label}>
      {rows?.map((row) => (
        <Box component="li" key={row.auditId}>
          <Typography variant="body2">
            <strong>{row.createdBy}</strong>{' '}
            <Typography component="span" variant="caption" color="text.secondary">
              {formatSince(row.createdOn)}
            </Typography>
          </Typography>
          <Typography variant="body2">{row.displayMsg}</Typography>
        </Box>
      ))}
    </Stack>
  );
}

/** Misc line of an activity row (page 19): Completed/Started, Due, retries. */
function activityMisc(activity: WorkflowActivity): string {
  const parts = [activity.state === 'COMPLETED' ? `Completed ${formatSince(activity.endTime)}` : `Started ${formatSince(activity.startTime)}`];
  if (activity.dueOn) parts.push(`Due ${formatSince(activity.dueOn)}`);
  const retries = activity.retryCount ?? 0;
  if (retries === 1) parts.push('1 retry');
  else if (retries > 1) parts.push(`${retries} retries`);
  return parts.join(' · ');
}

function ActivityAudit({ workflowId, activity, onClose }: { workflowId: number; activity: WorkflowActivity; onClose: () => void }) {
  const activityId = activity.activityId!;
  const audit = useQuery({
    queryKey: workflowKeys.audit(workflowId, activityId),
    queryFn: ({ signal }) => fetchActivityAudit(workflowId, activityId, signal),
  });
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="activity-audit-title">
      <DialogTitle id="activity-audit-title">Activity Audit</DialogTitle>
      <DialogContent dividers>
        {audit.isLoading && <LoadingState />}
        {audit.isError && <ErrorState error={audit.error} onRetry={() => void audit.refetch()} />}
        <AuditList rows={audit.data} label="Activity Audit" />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}

function EditVariable({ workflowId, variable, onClose, onDone }: { workflowId: number; variable: WorkflowVariable; onClose: () => void; onDone: () => Promise<void> }) {
  const [serverError, setServerError] = useState<string | null>(null);
  // the popup is pre-filled with the variable's value (DISCOVERY U8)
  const current = variable.value ?? '';
  const form = useForm<VariableFormValues>({ resolver: zodResolver(variableSchema), defaultValues: { value: current } });
  const value = form.watch('value');
  const submit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      // P19_NEW_VALUE: trim both
      await updateWorkflowVariable(workflowId, variable.staticId!, values.value.trim());
      await onDone();
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['value']));
    }
  });
  return (
    <FormDialog
      title="Edit Variable"
      maxWidth="xs"
      onClose={onClose}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          {/* enabled only while the new value differs from the current one */}
          <Button type="submit" variant="contained" disabled={value === current || form.formState.isSubmitting}>
            Apply Changes
          </Button>
        </>
      }
    >
      <ServerErrorAlert message={serverError} />
      <Typography variant="body2">
        <Typography component="span" variant="body2" color="text.secondary">
          Variable{' '}
        </Typography>
        {variable.label ?? variable.staticId}
      </Typography>
      <FormTextField control={form.control} name="value" label="New Value" multiline minRows={3} autoFocus />
    </FormDialog>
  );
}

function VariableRows({ rows, onEdit }: { rows: WorkflowVariable[] | undefined; onEdit?: (variable: WorkflowVariable) => void }) {
  if (!rows?.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No data found.
      </Typography>
    );
  }
  return (
    <Stack spacing={1}>
      {rows.map((row) => (
        <Stack key={row.staticId} direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="body2" color="text.secondary">
              {row.label ?? row.staticId}
            </Typography>
            <Typography variant="body2">{row.value}</Typography>
          </Box>
          {onEdit && (
            <Button size="small" onClick={() => onEdit(row)} aria-label={`Edit ${row.label ?? row.staticId}`}>
              Edit
            </Button>
          )}
        </Stack>
      ))}
    </Stack>
  );
}

/**
 * APEX page 19 — Workflow Form (drawer over /workflows, ADMIN only). Suspend / Resume / Terminate / Retry
 * follow the instance's `allowedOperations` (the replacement of `apex_workflow.is_allowed`) and close the
 * drawer with their success message; "Apply Changes" of Edit Variable keeps it open.
 */
export default function WorkflowFormPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [auditOf, setAuditOf] = useState<WorkflowActivity | null>(null);
  const [editing, setEditing] = useState<WorkflowVariable | null>(null);

  const close = () => navigate({ pathname: '/workflows', search });

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: workflowKeys.one(id),
    queryFn: ({ signal }) => fetchWorkflow(id, signal),
    enabled: Number.isFinite(id),
  });
  const workflow = data?.workflow;
  const allowed = (operation: WorkflowOperation) => workflow?.allowedOperations?.includes(operation) ?? false;

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: workflowKeys.list }),
      queryClient.invalidateQueries({ queryKey: taskKeys.list }),
      queryClient.invalidateQueries({ queryKey: requestKeys.list }),
    ]);

  const action = useMutation({
    mutationFn: (name: WorkflowAction) => runWorkflowAction(id, name),
    onSuccess: async (result, name) => {
      notify.success(result?.message ?? ACTIONS.find((a) => a.action === name)!.message);
      close();
      await refresh();
    },
    onError: (failure) => notify.error(failure),
  });

  let body: ReactNode;
  if (!Number.isFinite(id) || (isApiError(error) && error.isNotFound)) {
    body = <Alert severity="info">The workflow does not exist.</Alert>;
  } else if (error) {
    body = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (isLoading || !workflow) {
    body = <LoadingState />;
  } else {
    body = (
      <>
        <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography component="h3" variant="h6">
              {workflow.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>{workflow.workflowDefName}</strong>
              {workflow.initiator && (
                <>
                  {' · '}Initiated by {workflow.initiator} {formatSince(workflow.createdOn)}
                </>
              )}
            </Typography>
          </Box>
          <StatusBadge status={workflow.state} size="medium" />
        </Stack>

        <Box component="section" aria-label="Activities">
          <Typography component="h3" variant="subtitle1" fontWeight={600} gutterBottom>
            Activities
          </Typography>
          {data?.activities?.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No data found.
            </Typography>
          )}
          <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {data?.activities?.map((activity) => (
              <Stack component="li" key={activity.activityId} direction="row" spacing={2} justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Link component="button" type="button" variant="body2" fontWeight={600} aria-haspopup="dialog" onClick={() => setAuditOf(activity)}>
                    {activity.name}
                  </Link>
                  {activity.errorMessage && (
                    <Typography variant="body2" color="error">
                      {activity.errorMessage}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" component="div">
                    {activityMisc(activity)}
                  </Typography>
                </Box>
                <StatusBadge status={activity.state} />
              </Stack>
            ))}
          </Stack>
        </Box>

        <Collapsible title="Variables" defaultExpanded>
          <VariableRows rows={data?.variables} onEdit={allowed('UPDATE_VARIABLE') ? setEditing : undefined} />
        </Collapsible>
        <Collapsible title="Parameters">
          <VariableRows rows={data?.parameters} />
        </Collapsible>
        <Collapsible title="History">
          <AuditList rows={data?.history} label="History" />
        </Collapsible>
        {/* DISCOVERY U12: static diagram of the instance's activities with their states */}
        <Collapsible title="Workflow Diagram">
          <Stack component="ol" direction="row" useFlexGap flexWrap="wrap" spacing={1} alignItems="center" sx={{ listStyle: 'none', p: 0, m: 0 }} aria-label="Workflow Diagram">
            {data?.activities?.map((activity, index) => (
              <Stack component="li" key={activity.activityId} direction="row" spacing={1} alignItems="center">
                {index > 0 && <span aria-hidden="true">→</span>}
                <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, px: 1, py: 0.5 }}>
                  <Typography variant="caption" component="div">
                    {activity.name}
                  </Typography>
                  <StatusBadge status={activity.state} />
                </Box>
              </Stack>
            ))}
          </Stack>
        </Collapsible>
      </>
    );
  }

  const actions = (
    <>
      <Button onClick={close}>Cancel</Button>
      <Box sx={{ flex: 1 }} />
      {ACTIONS.filter(({ operation }) => allowed(operation)).map(({ action: name, label, hot }) => (
        <Button key={name} variant={hot ? 'contained' : 'outlined'} disabled={action.isPending} onClick={() => action.mutate(name)}>
          {label}
        </Button>
      ))}
    </>
  );

  return (
    <>
      <FormDrawer title="Workflow Details" onClose={close} actions={actions}>
        {body}
      </FormDrawer>
      {auditOf && <ActivityAudit workflowId={id} activity={auditOf} onClose={() => setAuditOf(null)} />}
      {editing && (
        <EditVariable
          workflowId={id}
          variable={editing}
          onClose={() => setEditing(null)}
          onDone={async () => {
            setEditing(null);
            notify.success('Variable updated');
            await Promise.all([queryClient.invalidateQueries({ queryKey: workflowKeys.one(id) }), refresh()]);
          }}
        />
      )}
    </>
  );
}
