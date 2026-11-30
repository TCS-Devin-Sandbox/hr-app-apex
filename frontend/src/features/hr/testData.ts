import type { Employee } from './api';

export const KING: Employee = {
  employeeId: 100,
  firstName: 'Steven',
  lastName: 'King',
  email: 'SKING',
  phoneNumber: '515.123.4567',
  hireDate: '2013-06-17',
  jobId: 'AD_PRES',
  jobTitle: 'President',
  salary: 24000,
  departmentId: 90,
  departmentName: 'Executive',
  rowVersion: 'v1',
};

export const KOCHHAR: Employee = {
  employeeId: 101,
  firstName: 'Neena',
  lastName: 'Kochhar',
  email: 'NKOCHHAR',
  hireDate: '2015-09-21',
  jobId: 'AD_VP',
  jobTitle: 'Administration Vice President',
  salary: 17000,
  managerId: 100,
  managerName: 'Steven King',
  departmentId: 90,
  departmentName: 'Executive',
  rowVersion: 'v2',
};

const LOVS: Record<string, { value: string | number; label: string }[]> = {
  departments: [
    { value: 90, label: 'Executive' },
    { value: 60, label: 'IT' },
  ],
  jobs: [
    { value: 'AD_PRES', label: 'President' },
    { value: 'IT_PROG', label: 'Programmer' },
  ],
  managers: [{ value: 100, label: 'Steven King' }],
  locations: [{ value: 1700, label: 'Seattle' }],
  countries: [{ value: 'US', label: 'United States of America' }],
};

export const lovHandlers = {
  'GET /lovs/:name': ({ path }: { path: string }) => LOVS[path.split('/').pop() ?? ''] ?? [],
};
