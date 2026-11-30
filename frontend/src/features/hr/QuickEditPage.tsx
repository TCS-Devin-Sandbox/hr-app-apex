import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { errorMessage, isApiError, useLov, type LovItem } from '../../api';
import { useAuth } from '../../auth';
import { ACTION_PROCESSED_MESSAGE } from '../../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { useNotify } from '../../components/Notifications';
import { PageHeader } from '../../components/PageHeader';
import { formatIsoDate } from '../../lib/format';
import { employeeKeys, fetchEmployees, saveEmployeeBatch, type Employee, type EmployeeGridRow } from './api';
import { gridRowSchema } from './schemas';

type Field = 'firstName' | 'lastName' | 'departmentId' | 'managerId' | 'jobId' | 'hireDate' | 'salary' | 'commissionPct' | 'email' | 'phoneNumber';
type Draft = Partial<Record<Field, string | number | null>> & { employeeId?: number; rowVersion?: string };
type NewRow = Draft & { key: number };
type RowErrors = Partial<Record<Field, string>>;

interface ColumnDef {
  field: Field;
  header: string;
  kind: 'text' | 'number' | 'date' | 'select';
  lov?: 'departments' | 'managers' | 'jobs';
  /** sort property of `/api/employees` */
  sortField?: string;
  width: number;
}

// Grid columns of page 22 in display order
const COLUMNS: ColumnDef[] = [
  { field: 'firstName', header: 'First Name', kind: 'text', width: 130 },
  { field: 'lastName', header: 'Last Name', kind: 'text', width: 130 },
  { field: 'departmentId', header: 'Department', kind: 'select', lov: 'departments', sortField: 'departmentName', width: 170 },
  { field: 'managerId', header: 'Manager', kind: 'select', lov: 'managers', sortField: 'managerName', width: 170 },
  { field: 'jobId', header: 'Job', kind: 'select', lov: 'jobs', sortField: 'jobTitle', width: 190 },
  { field: 'hireDate', header: 'Hire Date', kind: 'date', width: 150 },
  { field: 'salary', header: 'Salary', kind: 'number', width: 110 },
  { field: 'commissionPct', header: 'Comm. %', kind: 'number', width: 90 },
  { field: 'email', header: 'Email', kind: 'text', width: 130 },
  { field: 'phoneNumber', header: 'Phone Number', kind: 'text', width: 150 },
];

const FIELDS = COLUMNS.map((column) => column.field);

function toDraft(row: Employee): Draft {
  const draft: Draft = { employeeId: row.employeeId, rowVersion: row.rowVersion };
  for (const field of FIELDS) (draft as Record<string, unknown>)[field] = row[field] ?? null;
  return draft;
}

function validate(draft: Draft): { row: EmployeeGridRow | null; errors: RowErrors } {
  const result = gridRowSchema.safeParse(draft);
  if (result.success) {
    const values: Record<string, unknown> = { ...result.data };
    // an empty text is stored as NULL
    for (const key of Object.keys(values)) if (values[key] === '') values[key] = null;
    return { row: { ...values, employeeId: draft.employeeId, rowVersion: draft.rowVersion } as EmployeeGridRow, errors: {} };
  }
  const errors: RowErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as Field;
    errors[field] ??= issue.message;
  }
  return { row: null, errors };
}

interface CellProps {
  column: ColumnDef;
  label: string;
  value: string | number | null | undefined;
  options: LovItem[];
  error?: string;
  disabled?: boolean;
  onChange: (value: string | number | null) => void;
}

function Cell({ column, label, value, options, error, disabled, onChange }: CellProps) {
  const common = {
    size: 'small' as const,
    variant: 'standard' as const,
    fullWidth: true,
    disabled,
    error: error !== undefined,
    helperText: error,
    slotProps: { htmlInput: { 'aria-label': label } },
  };
  if (column.kind === 'select') {
    const known = value == null || options.some((option) => option.value === value);
    return (
      <TextField
        {...common}
        select
        value={value ?? ''}
        onChange={(event) => {
          const raw: unknown = event.target.value;
          onChange(raw === '' ? null : (raw as string | number));
        }}
      >
        <MenuItem value="">
          <em>&nbsp;</em>
        </MenuItem>
        {/* "extra values shown": a value that is not in the list stays */}
        {!known && <MenuItem value={value as string | number}>{String(value)}</MenuItem>}
        {options.map((option) => (
          <MenuItem key={String(option.value)} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }
  if (column.kind === 'number') {
    return <TextField {...common} type="number" value={value ?? ''} onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))} />;
  }
  return (
    <TextField
      {...common}
      type={column.kind === 'date' ? 'date' : 'text'}
      value={column.kind === 'date' ? formatIsoDate(value as string | null) : (value ?? '')}
      onChange={(event) => onChange(event.target.value === '' && column.kind === 'date' ? null : event.target.value)}
    />
  );
}

/**
 * APEX page 22, Quick Edit: editable grid on EMPLOYEES. Cells are edited in place, rows are added
 * and marked for deletion, and Save sends all changes in one transaction (`POST /employees/batch`:
 * created, updated and deleted rows, each existing row with the `rowVersion` it was read with).
 */
export default function QuickEditPage() {
  const { can } = useAuth();
  const canEdit = can('employees.edit');
  const queryClient = useQueryClient();
  const notify = useNotify();
  const departments = useLov('departments');
  const managers = useLov('managers');
  const jobs = useLov('jobs');
  const options = { departments: departments.data ?? [], managers: managers.data ?? [], jobs: jobs.data ?? [] };

  const [edits, setEdits] = useState<Record<number, Draft>>({});
  const [deleted, setDeleted] = useState<Record<number, Draft>>({});
  const [added, setAdded] = useState<NewRow[]>([]);
  const [nextKey, setNextKey] = useState(1);
  const [errors, setErrors] = useState<Record<string, RowErrors>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const changeCount = Object.keys(edits).length + Object.keys(deleted).length + added.length;

  const clearError = (rowKey: string, field: Field) =>
    setErrors((all) => {
      if (!all[rowKey]?.[field]) return all;
      const rest = { ...all[rowKey] };
      delete rest[field];
      return { ...all, [rowKey]: rest };
    });

  const editRow = (row: Employee, field: Field, value: string | number | null) => {
    const id = row.employeeId!;
    setEdits((all) => ({ ...all, [id]: { ...(all[id] ?? toDraft(row)), [field]: value } }));
    clearError(String(id), field);
  };

  const editAdded = (key: number, field: Field, value: string | number | null) => {
    setAdded((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
    clearError(`new-${key}`, field);
  };

  const addRow = () => {
    const row: NewRow = { key: nextKey };
    for (const field of FIELDS) (row as Record<string, unknown>)[field] = null;
    setAdded((rows) => [...rows, row]);
    setNextKey(nextKey + 1);
  };

  const toggleDelete = (row: Employee) => {
    const id = row.employeeId!;
    setDeleted((all) => {
      if (all[id]) {
        const rest = { ...all };
        delete rest[id];
        return rest;
      }
      return { ...all, [id]: toDraft(row) };
    });
  };

  const discard = () => {
    setEdits({});
    setDeleted({});
    setAdded([]);
    setErrors({});
    setServerError(null);
  };

  const save = async () => {
    setServerError(null);
    const nextErrors: Record<string, RowErrors> = {};
    const created: EmployeeGridRow[] = [];
    const updated: EmployeeGridRow[] = [];
    for (const row of added) {
      const { row: valid, errors: rowErrors } = validate(row);
      if (valid) created.push(valid);
      else nextErrors[`new-${row.key}`] = rowErrors;
    }
    for (const [id, draft] of Object.entries(edits)) {
      if (deleted[Number(id)]) continue; // a deleted row is not validated or updated
      const { row: valid, errors: rowErrors } = validate(draft);
      if (valid) updated.push(valid);
      else nextErrors[id] = rowErrors;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setServerError('Correct the errors in the grid before saving.');
      return;
    }
    setSaving(true);
    try {
      await saveEmployeeBatch({
        created,
        updated,
        deleted: Object.values(deleted).map((row) => ({ employeeId: row.employeeId!, rowVersion: row.rowVersion })),
      });
      discard();
      await queryClient.invalidateQueries({ queryKey: employeeKeys.list });
      await queryClient.invalidateQueries({ queryKey: ['lov', 'managers'] });
      notify.success(ACTION_PROCESSED_MESSAGE);
    } catch (error) {
      const fieldErrors = isApiError(error) ? error.fieldErrors.map((entry) => `${entry.field}: ${entry.message}`) : [];
      setServerError([errorMessage(error), ...fieldErrors].join(' — '));
    } finally {
      setSaving(false);
    }
  };

  const columns: DataTableColumn<Employee>[] = [
    ...(canEdit
      ? [
          {
            field: 'delete',
            header: '',
            width: 48,
            csvValue: () => '',
            render: (row: Employee) => {
              const marked = deleted[row.employeeId!] !== undefined;
              return (
                <IconButton size="small" color={marked ? 'error' : 'default'} aria-pressed={marked} aria-label={`Delete row ${row.employeeId}`} title={marked ? 'Revert delete' : 'Delete row'} onClick={() => toggleDelete(row)}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              );
            },
          },
        ]
      : []),
    {
      field: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      render: (row) => (
        <Typography component="span" variant="body2" sx={{ textDecoration: deleted[row.employeeId!] ? 'line-through' : undefined }}>
          {row.employeeId}
        </Typography>
      ),
    },
    ...COLUMNS.map(
      (column): DataTableColumn<Employee> => ({
        field: column.field,
        header: column.header,
        sortable: true,
        sortField: column.sortField,
        width: column.width,
        render: (row) => {
          const id = row.employeeId!;
          const draft = edits[id];
          return (
            <Cell
              column={column}
              label={`${column.header} of row ${id}`}
              value={draft ? draft[column.field] : row[column.field]}
              options={column.lov ? options[column.lov] : []}
              error={errors[String(id)]?.[column.field]}
              disabled={!canEdit || saving || deleted[id] !== undefined}
              onChange={(value) => editRow(row, column.field, value)}
            />
          );
        },
      }),
    ),
  ];

  return (
    <>
      <PageHeader title="Quick Edit" />
      <Stack spacing={2}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        {added.length > 0 && (
          <Paper variant="outlined">
            <Typography component="h2" variant="subtitle2" sx={{ px: 2, pt: 1.5 }}>
              New rows
            </Typography>
            <TableContainer>
              <Table size="small" aria-label="New rows">
                <TableHead>
                  <TableRow>
                    <TableCell />
                    {COLUMNS.map((column) => (
                      <TableCell key={column.field} sx={{ fontWeight: 600, whiteSpace: 'nowrap', width: column.width }}>
                        {column.header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {added.map((row, index) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <IconButton size="small" aria-label={`Remove new row ${index + 1}`} title="Remove row" onClick={() => setAdded((rows) => rows.filter((r) => r.key !== row.key))}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </TableCell>
                      {COLUMNS.map((column) => (
                        <TableCell key={column.field}>
                          <Cell
                            column={column}
                            label={`${column.header} of new row ${index + 1}`}
                            value={row[column.field]}
                            options={column.lov ? options[column.lov] : []}
                            error={errors[`new-${row.key}`]?.[column.field]}
                            disabled={saving}
                            onChange={(value) => editAdded(row.key, column.field, value)}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}
        <DataTable<Employee>
          label="Quick Edit"
          queryKey={employeeKeys.list}
          fetchPage={fetchEmployees}
          getRowId={(row) => row.employeeId!}
          columns={columns}
          csvFileName="employees.csv"
          toolbar={
            canEdit && (
              <>
                <Button variant="outlined" onClick={addRow} disabled={saving}>
                  Add Row
                </Button>
                {changeCount > 0 && (
                  <Button onClick={discard} disabled={saving}>
                    Discard Changes
                  </Button>
                )}
                <Button variant="contained" onClick={() => void save()} disabled={saving || changeCount === 0}>
                  Save
                </Button>
              </>
            )
          }
        />
      </Stack>
    </>
  );
}
