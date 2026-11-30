import { api, type ListQuery, type Schemas } from '../../api';

export type KpiCard = Schemas['KpiCard'];
export type DepartmentCount = Schemas['DepartmentCount'];
export type HireYearCount = Schemas['HireYearCount'];
export type JobCount = Schemas['JobCount'];
export type SalaryGrowthSeries = Schemas['SalaryGrowthSeries'];
export type SalaryDistribution = Schemas['SalaryDistribution'];
export type DrillDownEmployee = Schemas['DrillDownEmployee'];
export type JobEmployeeCount = Schemas['JobEmployeeCount'];
export type JobAverageSalary = Schemas['JobAverageSalary'];
export type JobSalaryRange = Schemas['JobSalaryRange'];
export type CalendarEvent = Schemas['CalendarEvent'];

export const dashboardKeys = {
  kpis: ['dashboard', 'kpis'] as const,
  employeesByDepartment: ['dashboard', 'employees-by-department'] as const,
  employeesByHireYear: ['dashboard', 'employees-by-hire-year'] as const,
  employeesByJob: ['dashboard', 'employees-by-job'] as const,
  salaryGrowth: ['dashboard', 'salary-growth'] as const,
  salaryDistribution: ['dashboard', 'salary-distribution'] as const,
  drillDown: ['dashboard', 'drill-down'] as const,
};

export const chartKeys = {
  employeesByJob: ['charts', 'employees-by-job'] as const,
  averageSalaryByJob: ['charts', 'average-salary-by-job'] as const,
  salaryRangeByJob: ['charts', 'salary-range-by-job'] as const,
};

export const calendarKeys = {
  range: (start: string, end: string) => ['calendar', start, end] as const,
};

// page 1
export const fetchKpis = (signal?: AbortSignal) => api.get<KpiCard[]>('/dashboard/kpis', { signal });
export const fetchEmployeesByDepartment = (signal?: AbortSignal) => api.get<DepartmentCount[]>('/dashboard/employees-by-department', { signal });
export const fetchEmployeesByHireYear = (signal?: AbortSignal) => api.get<HireYearCount[]>('/dashboard/employees-by-hire-year', { signal });
export const fetchEmployeesByJob = (signal?: AbortSignal) => api.get<JobCount[]>('/dashboard/employees-by-job', { signal });
export const fetchSalaryGrowth = (signal?: AbortSignal) => api.get<SalaryGrowthSeries[]>('/dashboard/salary-growth', { signal });
export const fetchSalaryDistribution = (signal?: AbortSignal) => api.get<SalaryDistribution[]>('/dashboard/salary-distribution', { signal });

// page 10
export const fetchDrillDown = (query: ListQuery, signal?: AbortSignal) => api.getPage<DrillDownEmployee>('/dashboard/drill-down', query, { signal });

// page 9
export const fetchChartEmployeesByJob = (signal?: AbortSignal) => api.get<JobEmployeeCount[]>('/charts/employees-by-job', { signal });
export const fetchChartAverageSalaryByJob = (signal?: AbortSignal) => api.get<JobAverageSalary[]>('/charts/average-salary-by-job', { signal });
export const fetchChartSalaryRangeByJob = (signal?: AbortSignal) => api.get<JobSalaryRange[]>('/charts/salary-range-by-job', { signal });

// page 17
export const fetchCalendar = (start: string, end: string, signal?: AbortSignal) =>
  api.get<CalendarEvent[]>('/calendar', { params: { start, end }, signal });
