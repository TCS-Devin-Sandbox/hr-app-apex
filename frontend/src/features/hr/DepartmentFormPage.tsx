import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import { FormDialog, FormTextField, LovSelect } from '../../components/form';
import { createDepartment, deleteDepartment, departmentKeys, fetchDepartment, updateDepartment, type Department, type DepartmentRequest } from './api';
import { departmentFields, departmentSchema, type DepartmentFormValues } from './schemas';
import { useCrudForm } from './useCrudForm';

const EMPTY: DepartmentFormValues = { departmentName: '', managerId: null, locationId: null };

/**
 * APEX page 13, Department Form: modal over Departments for `/departments/:id/edit`.
 * `/departments/new` works but no page links to it (DISCOVERY U2).
 */
export default function DepartmentFormPage() {
  const form = useForm<DepartmentFormValues>({ resolver: zodResolver(departmentSchema), defaultValues: EMPTY });
  const crud = useCrudForm<DepartmentFormValues, Department, DepartmentRequest>({
    form,
    entity: 'Department',
    listPath: '/departments',
    invalidate: [departmentKeys.list],
    oneKey: departmentKeys.one,
    permission: 'departments.edit',
    fieldNames: departmentFields,
    load: fetchDepartment,
    toValues: (row) => ({ departmentName: row.departmentName ?? '', managerId: row.managerId ?? null, locationId: row.locationId ?? null }),
    create: createDepartment,
    update: updateDepartment,
    remove: deleteDepartment,
  });
  const { control } = form;

  return (
    <FormDialog title="Department Form" onClose={crud.close} onSubmit={crud.onSubmit} actions={crud.actions}>
      {crud.alerts}
      {crud.status ?? (
        <>
          {!crud.isNew && <TextField label="Department ID" value={crud.id} size="small" fullWidth slotProps={{ input: { readOnly: true } }} />}
          <FormTextField control={control} name="departmentName" label="Department Name" required />
          <LovSelect control={control} name="managerId" label="Manager" lov="managers" nullLabel="" />
          <LovSelect control={control} name="locationId" label="Location" lov="locations" nullLabel="" />
        </>
      )}
    </FormDialog>
  );
}
