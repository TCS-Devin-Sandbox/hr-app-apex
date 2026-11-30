import { z } from 'zod';
import { optionalChoice, optionalNumber, optionalText, requiredChoice, requiredDate, requiredMessage, requiredNumber, requiredText } from '../../components/form';

/** Page 3, Employee Form: required items and maximum lengths of the APEX items. */
export const employeeSchema = z.object({
  firstName: requiredText('First Name', 20),
  lastName: requiredText('Last Name', 25),
  departmentId: requiredNumber('Department'),
  jobId: requiredChoice('Job'),
  hireDate: requiredDate('Hire Date'),
  salary: requiredNumber('Salary'),
  commissionPct: optionalNumber(),
  email: requiredText('Email', 25),
  phoneNumber: optionalText('Phone Number', 20),
  managerId: optionalNumber(),
});
export type EmployeeFormValues = z.input<typeof employeeSchema>;
export const employeeFields = ['firstName', 'lastName', 'departmentId', 'jobId', 'hireDate', 'salary', 'commissionPct', 'email', 'phoneNumber', 'managerId'] as const;

/** Page 13, Department Form. */
export const departmentSchema = z.object({
  departmentName: requiredText('Department Name', 30),
  managerId: optionalNumber(),
  locationId: optionalNumber(),
});
export type DepartmentFormValues = z.input<typeof departmentSchema>;
export const departmentFields = ['departmentName', 'managerId', 'locationId'] as const;

/** Page 14, Location Form. */
export const locationSchema = z.object({
  streetAddress: optionalText('Street Address', 40),
  city: requiredText('City', 30),
  postalCode: optionalText('Postal Code', 12),
  countryId: optionalChoice(),
  stateProvince: optionalText('State Province', 25),
  latitude: optionalNumber(),
  longitude: optionalNumber(),
});
export type LocationFormValues = z.input<typeof locationSchema>;
export const locationFields = ['streetAddress', 'city', 'postalCode', 'countryId', 'stateProvince', 'latitude', 'longitude'] as const;

const trimmed = (label: string, max: number) =>
  z
    .string()
    .nullable()
    .transform((value) => (value ?? '').trim())
    .pipe(optionalText(label, max));
const trimmedRequired = (label: string, max: number) =>
  z
    .string()
    .nullable()
    .transform((value) => (value ?? '').trim())
    .pipe(requiredText(label, max));

/**
 * Page 22, Quick Edit grid row: text columns are trimmed, only Last Name, Job, Hire Date and Email
 * are required (First Name, Department and Salary are not, unlike the page-3 form).
 */
export const gridRowSchema = z.object({
  firstName: trimmed('First Name', 20),
  lastName: trimmedRequired('Last Name', 25),
  departmentId: optionalNumber(),
  managerId: optionalNumber(),
  jobId: z
    .string()
    .nullable()
    .refine((value) => value != null && value !== '', requiredMessage('Job')),
  hireDate: z
    .string()
    .nullable()
    .transform((value) => value ?? '')
    .pipe(requiredDate('Hire Date')),
  salary: optionalNumber(),
  commissionPct: optionalNumber(),
  email: trimmedRequired('Email', 25),
  phoneNumber: trimmed('Phone Number', 20),
});
export type GridRowValues = z.input<typeof gridRowSchema>;
