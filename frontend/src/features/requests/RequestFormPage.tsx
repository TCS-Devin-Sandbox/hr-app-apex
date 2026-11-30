import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { isApiError } from '../../api';
import { useAuth } from '../../auth';
import { ACTION_PROCESSED_MESSAGE, ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { FormDateField, FormDialog, LovSelect, ServerErrorAlert, applyServerErrors, blankToNull } from '../../components/form';
import { LoadingState } from '../../components/LoadingState';
import { useNotify } from '../../components/Notifications';
import { StatusBadge } from '../../components/StatusBadge';
import { createRequest, deleteRequest, fetchRequest, requestKeys, taskKeys, updateRequest, workflowKeys, type RequestInput } from './api';
import { requestFieldNames, requestSchema, type RequestFormValues } from './schemas';

const EMPTY: RequestFormValues = { employeeId: null as unknown as number, reason: null as unknown as string, startDate: '', endDate: '' };

/** `YYYY-MM-DD HH24:MI:SS` of P16_CREATED / P16_UPDATED. */
function formatTimestamp(value: string | null | undefined): string {
  return value == null ? '' : value.slice(0, 19).replace('T', ' ');
}

function DisplayOnly({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" component="div">
        {label}
      </Typography>
      <Typography component="div">{children}</Typography>
    </Box>
  );
}

/**
 * APEX page 16 — Request Form (modal dialog over /requests): `/requests/new` and `/requests/:id`.
 * "Save Only" keeps the request a Draft, "Submit Request" starts the workflow. Both exist only for a
 * new request or a Draft; Delete is offered in every status and the fields are never read-only (DISCOVERY p16 quirks).
 */
export default function RequestFormPage() {
  const params = useParams();
  const id = params.id === undefined ? undefined : Number(params.id);
  const isNew = id === undefined;
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const { can } = useAuth();
  const canEdit = can('requests.edit');
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const close = () => navigate({ pathname: '/requests', search });

  const { data: request, error, isLoading, refetch } = useQuery({
    queryKey: requestKeys.one(id ?? 0),
    queryFn: ({ signal }) => fetchRequest(id!, signal),
    enabled: !isNew && Number.isFinite(id),
  });

  const form = useForm<RequestFormValues>({ resolver: zodResolver(requestSchema), defaultValues: EMPTY });
  const { reset } = form;
  useEffect(() => {
    if (request) {
      reset({
        employeeId: request.employeeId ?? (null as unknown as number),
        reason: request.reason ?? (null as unknown as string),
        startDate: request.startDate ?? '',
        endDate: request.endDate ?? '',
      });
    }
  }, [request, reset]);

  const afterWrite = async () => {
    // a submit creates a workflow instance and possibly a task
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: requestKeys.list }),
      queryClient.invalidateQueries({ queryKey: taskKeys.list }),
      queryClient.invalidateQueries({ queryKey: workflowKeys.list }),
    ]);
  };

  const save = useMutation({
    mutationFn: ({ values, submit }: { values: RequestFormValues; submit: boolean }) => {
      const body = blankToNull(values) as RequestInput;
      return isNew ? createRequest(body, submit) : updateRequest(id, { ...body, rowVersion: request?.rowVersion }, submit);
    },
    onSuccess: async () => {
      await afterWrite();
      notify.success(ACTION_PROCESSED_MESSAGE);
      close();
    },
    onError: (failure) => setServerError(applyServerErrors(failure, form.setError, requestFieldNames)),
  });

  const remove = useMutation({
    mutationFn: () => deleteRequest(id!, request?.rowVersion),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: requestKeys.one(id!) });
      await afterWrite();
      notify.success(ACTION_PROCESSED_MESSAGE);
      close();
    },
    onError: (failure) => {
      setConfirmDelete(false);
      setServerError(applyServerErrors(failure, form.setError, requestFieldNames));
    },
  });

  const submitWith = (submit: boolean) =>
    form.handleSubmit((values) => {
      setServerError(null);
      save.mutate({ values, submit });
    });

  const busy = save.isPending || remove.isPending;
  // INSERT / INSERT-BEFORE-SUBMIT: no id; UPDATE / UPDATE-BEFORE-SUBMIT: id and status Draft
  const saveable = canEdit && (isNew || request?.editable === true);
  const loaded = isNew || request !== undefined;

  const actions = (
    <>
      <Button onClick={close} disabled={busy}>
        Cancel
      </Button>
      {canEdit && !isNew && request && (
        <Button color="error" onClick={() => setConfirmDelete(true)} disabled={busy}>
          Delete
        </Button>
      )}
      <Box sx={{ flex: 1 }} />
      {saveable && loaded && (
        <>
          <Button variant="outlined" onClick={submitWith(false)} disabled={busy}>
            Save Only
          </Button>
          <Button type="submit" variant="contained" disabled={busy}>
            Submit Request
          </Button>
        </>
      )}
    </>
  );

  let body: React.ReactNode;
  if (!isNew && (!Number.isFinite(id) || (isApiError(error) && error.isNotFound))) {
    body = <Alert severity="info">The request does not exist.</Alert>;
  } else if (error) {
    body = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (isLoading || !loaded) {
    body = <LoadingState />;
  } else {
    body = (
      <>
        <ServerErrorAlert message={serverError} />
        {request && (
          <Stack direction="row" spacing={4}>
            <DisplayOnly label="Request ID">{request.requestId}</DisplayOnly>
            <DisplayOnly label="Status">
              <StatusBadge status={request.status} />
            </DisplayOnly>
          </Stack>
        )}
        {!request && (
          <DisplayOnly label="Status">
            <StatusBadge status="Draft" />
          </DisplayOnly>
        )}
        <LovSelect control={form.control} name="employeeId" label="Employee" lov="employees" nullLabel="" required />
        <LovSelect control={form.control} name="reason" label="Reason" lov="request-reasons" nullLabel="" required />
        <FormDateField control={form.control} name="startDate" label="Start Date" required />
        <FormDateField control={form.control} name="endDate" label="End Date" required />
        {request && (
          <Stack direction="row" spacing={4}>
            <DisplayOnly label="Created">{formatTimestamp(request.created)}</DisplayOnly>
            <DisplayOnly label="Updated">{formatTimestamp(request.updated)}</DisplayOnly>
          </Stack>
        )}
      </>
    );
  }

  return (
    <>
      <FormDialog title="Request Form" onClose={close} onSubmit={saveable ? submitWith(true) : undefined} actions={actions}>
        {body}
      </FormDialog>
      <ConfirmDialog open={confirmDelete} busy={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setConfirmDelete(false)} />
    </>
  );
}
