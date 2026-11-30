import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { DefaultValues, FieldValues, Path, UseFormReturn } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { isApiError } from '../../api';
import { useAuth } from '../../auth';
import type { PermissionKey } from '../../auth/permissions';
import { ACTION_PROCESSED_MESSAGE, ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { ServerErrorAlert, applyServerErrors, blankToNull } from '../../components/form';
import { LoadingState } from '../../components/LoadingState';
import { useNotify } from '../../components/Notifications';

interface CrudFormOptions<V extends FieldValues, D extends { rowVersion?: string | null }, R> {
  form: UseFormReturn<V>;
  /** label of the row in messages, e.g. "Employee" */
  entity: string;
  /** route of the list page the overlay closes to */
  listPath: string;
  /** react-query keys to invalidate after a write */
  invalidate: readonly (readonly unknown[])[];
  oneKey: (id: number) => readonly unknown[];
  permission: PermissionKey;
  fieldNames: readonly Path<V>[];
  load: (id: number, signal?: AbortSignal) => Promise<D>;
  toValues: (row: D) => DefaultValues<V>;
  create: (body: R) => Promise<unknown>;
  update: (id: number, body: R) => Promise<unknown>;
  remove: (id: number, rowVersion: string | null | undefined) => Promise<unknown>;
}

/**
 * Behaviour shared by the APEX form pages 3, 13 and 14 (form on a table with CANCEL, DELETE, SAVE
 * and CREATE): loads the row of `:id`, creates or updates with the loaded `rowVersion`, deletes
 * after the APEX confirmation, shows "Action Processed." and closes the overlay back to its list.
 */
export function useCrudForm<V extends FieldValues, D extends { rowVersion?: string | null }, R>(options: CrudFormOptions<V, D, R>) {
  const { form, entity, listPath, invalidate, oneKey, permission, fieldNames, load, toValues, create, update, remove } = options;
  const params = useParams();
  const isNew = params.id === undefined;
  const id = Number(params.id);
  const validId = !isNew && Number.isInteger(id);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const { can } = useAuth();
  const canEdit = can(permission);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  // always read the current row when the form opens (APEX "Initialize form")
  const query = useQuery({ queryKey: oneKey(id), queryFn: ({ signal }) => load(id, signal), enabled: validId, gcTime: 0, staleTime: 0 });
  const row = query.data;
  const { reset } = form;
  useEffect(() => {
    if (row) reset(toValues(row));
    // toValues is a pure mapping; reset only when another row version arrives
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row, reset]);

  // keep the list's query string (search, sort, page of a URL-synced table)
  const close = () => navigate({ pathname: listPath, search: location.search });

  const done = async () => {
    await Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    notify.success(ACTION_PROCESSED_MESSAGE);
    close();
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setBusy(true);
    try {
      const body = blankToNull(values as Record<string, unknown>);
      // the zod schema of the form has validated the required values of the request
      if (isNew) await create(body as R);
      else await update(id, { ...body, rowVersion: row?.rowVersion } as R);
      await done();
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, fieldNames));
    } finally {
      setBusy(false);
    }
  });

  const onDelete = async () => {
    setServerError(null);
    setBusy(true);
    try {
      await remove(id, row?.rowVersion);
      setConfirmDelete(false);
      await done();
    } catch (error) {
      setConfirmDelete(false);
      setServerError(applyServerErrors(error, form.setError, fieldNames));
    } finally {
      setBusy(false);
    }
  };

  const notFound = (!isNew && !validId) || (isApiError(query.error) && query.error.isNotFound);
  const ready = isNew || (validId && row !== undefined);

  /** What to show instead of the items while the row is loading or cannot be loaded. */
  const status = notFound ? (
    <Alert severity="info">{`${entity} ${params.id} does not exist.`}</Alert>
  ) : query.isError ? (
    <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  ) : !ready ? (
    <LoadingState />
  ) : null;

  // CANCEL, DELETE, SAVE "Apply Changes" (row exists), CREATE (no row); write buttons need the edit permission
  const actions = (
    <>
      <Button onClick={close} disabled={busy}>
        Cancel
      </Button>
      {canEdit && !isNew && ready && (
        <Button color="error" variant="outlined" onClick={() => setConfirmDelete(true)} disabled={busy}>
          Delete
        </Button>
      )}
      {canEdit && ready && (
        <Button type="submit" variant="contained" disabled={busy}>
          {isNew ? 'Create' : 'Apply Changes'}
        </Button>
      )}
    </>
  );

  const alerts = (
    <>
      <ServerErrorAlert message={serverError} />
      <ConfirmDialog open={confirmDelete} busy={busy} onConfirm={() => void onDelete()} onCancel={() => setConfirmDelete(false)} />
    </>
  );

  return { isNew, id, row, ready, status, actions, alerts, onSubmit, close };
}
