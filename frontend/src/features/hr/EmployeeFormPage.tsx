import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import { FormDateField, FormDrawer, FormNumberField, FormTextField, LovSelect } from '../../components/form';
import { createEmployee, deleteEmployee, employeeKeys, fetchEmployee, updateEmployee, type Employee, type EmployeeRequest } from './api';
import { employeeFields, employeeSchema, type EmployeeFormValues } from './schemas';
import { useCrudForm } from './useCrudForm';

const EMPTY: EmployeeFormValues = {
  firstName: '',
  lastName: '',
  departmentId: null as unknown as number,
  jobId: null as unknown as string,
  hireDate: '',
  salary: null as unknown as number,
  commissionPct: null,
  email: '',
  phoneNumber: '',
  managerId: null,
};

/** APEX page 3, Employee Form: drawer over Employees for `/employees/new` and `/employees/:id/edit`. */
export default function EmployeeFormPage() {
  const form = useForm<EmployeeFormValues>({ resolver: zodResolver(employeeSchema), defaultValues: EMPTY });
  const crud = useCrudForm<EmployeeFormValues, Employee, EmployeeRequest>({
    form,
    entity: 'Employee',
    listPath: '/employees',
    invalidate: [employeeKeys.list],
    oneKey: employeeKeys.one,
    permission: 'employees.edit',
    fieldNames: employeeFields,
    load: fetchEmployee,
    toValues: (row) => ({
      firstName: row.firstName ?? '',
      lastName: row.lastName ?? '',
      departmentId: row.departmentId ?? undefined,
      jobId: row.jobId ?? undefined,
      hireDate: row.hireDate ?? '',
      salary: row.salary ?? undefined,
      commissionPct: row.commissionPct ?? null,
      email: row.email ?? '',
      phoneNumber: row.phoneNumber ?? '',
      managerId: row.managerId ?? null,
    }),
    create: createEmployee,
    update: updateEmployee,
    remove: deleteEmployee,
  });
  const { control } = form;

  return (
    <FormDrawer title="Employee Form" onClose={crud.close} onSubmit={crud.onSubmit} actions={crud.actions}>
      {crud.alerts}
      {crud.status ?? (
        <>
          {!crud.isNew && <TextField label="Employee Id" value={crud.id} size="small" fullWidth slotProps={{ input: { readOnly: true } }} />}
          <FormTextField control={control} name="firstName" label="First Name" required />
          <FormTextField control={control} name="lastName" label="Last Name" required />
          <LovSelect control={control} name="departmentId" label="Department" lov="departments" nullLabel="" required />
          <LovSelect control={control} name="jobId" label="Job" lov="jobs" nullLabel="" required />
          <FormDateField control={control} name="hireDate" label="Hire Date" required />
          <FormNumberField control={control} name="salary" label="Salary" required />
          <FormNumberField control={control} name="commissionPct" label="Commission %" />
          <FormTextField control={control} name="email" label="Email" required />
          <FormTextField control={control} name="phoneNumber" label="Phone Number" />
          <LovSelect control={control} name="managerId" label="Manager" lov="managers" nullLabel="" />
        </>
      )}
    </FormDrawer>
  );
}
