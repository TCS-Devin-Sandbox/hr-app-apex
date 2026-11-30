import { zodResolver } from '@hookform/resolvers/zod';
import { screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { api } from '../../api/client';
import { apiError, renderWithProviders } from '../../test';
import { FormDateField, FormNumberField, FormTextField, LovSelect, ServerErrorAlert, applyServerErrors, blankToNull, optionalNumber, optionalText, requiredDate, requiredNumber, requiredText } from '.';

const schema = z.object({
  lastName: requiredText('Last Name', 25),
  phoneNumber: optionalText('Phone Number', 20),
  hireDate: requiredDate('Hire Date'),
  salary: optionalNumber(),
  departmentId: requiredNumber('Department'),
});
type Values = z.input<typeof schema>;

function SampleForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { lastName: '', phoneNumber: '', hireDate: '', salary: null, departmentId: null as unknown as number },
  });
  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await api.post('/employees', blankToNull(values));
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['lastName', 'phoneNumber', 'hireDate', 'salary', 'departmentId']));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate>
      <ServerErrorAlert message={serverError} />
      <FormTextField control={form.control} name="lastName" label="Last Name" />
      <FormTextField control={form.control} name="phoneNumber" label="Phone Number" />
      <FormDateField control={form.control} name="hireDate" label="Hire Date" />
      <FormNumberField control={form.control} name="salary" label="Salary" />
      <LovSelect control={form.control} name="departmentId" label="Department" lov="departments" nullLabel="" />
      <button type="submit">Create</button>
    </form>
  );
}

const lovs = { 'GET /lovs/:name': () => [{ value: 10, label: 'Administration' }, { value: 20, label: 'Marketing' }] };

describe('form building blocks', () => {
  it('shows the client validation messages and does not call the backend', async () => {
    const { user, api: backend } = renderWithProviders(<SampleForm />, { api: lovs });
    await user.type(screen.getByLabelText('Phone Number'), '1'.repeat(21));
    await user.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('Last Name must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Phone Number must be at most 20 characters.')).toBeInTheDocument();
    expect(screen.getByText('Hire Date must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Department must have some value.')).toBeInTheDocument();
    expect(screen.getByLabelText('Last Name')).toBeInvalid();
    expect(backend.calls('POST /employees')).toHaveLength(0);
  });

  it('submits typed values: numbers, ISO date, LOV value, empty text as null', async () => {
    const { user, api: backend } = renderWithProviders(<SampleForm />, { api: { ...lovs, 'POST /employees': () => ({}) } });
    await user.type(screen.getByLabelText('Last Name'), 'King');
    await user.type(screen.getByLabelText('Hire Date'), '2024-03-01');
    await user.type(screen.getByLabelText('Salary'), '2500');
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Department' })).not.toHaveAttribute('aria-disabled'));
    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(await screen.findByRole('option', { name: 'Marketing' }));
    await user.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(backend.calls('POST /employees')).toHaveLength(1));
    expect(backend.calls('POST /employees')[0].body).toEqual({ lastName: 'King', phoneNumber: null, hireDate: '2024-03-01', salary: 2500, departmentId: 20 });
    expect(backend.calls('GET /lovs/:name')[0].path).toBe('/lovs/departments');
  });

  it('shows server validation errors on the fields and other errors above the form', async () => {
    const { user, api: backend } = renderWithProviders(<SampleForm />, {
      api: {
        ...lovs,
        'POST /employees': () => apiError(400, 'Validation failed', [
          { field: 'lastName', message: 'size must be between 0 and 25' },
          { field: 'email', message: 'must not be blank' },
        ]),
      },
    });
    await user.type(screen.getByLabelText('Last Name'), 'King');
    await user.type(screen.getByLabelText('Hire Date'), '2024-03-01');
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Department' })).not.toHaveAttribute('aria-disabled'));
    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(await screen.findByRole('option', { name: 'Administration' }));
    await user.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('size must be between 0 and 25')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('email: must not be blank');

    backend.on('POST /employees', () => apiError(409, 'The row was changed by another user'));
    await user.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('The row was changed by another user'));
  });
});
