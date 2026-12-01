import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export type Scalar = string | number | boolean | null;
export type Query = Record<string, Scalar | readonly Scalar[] | undefined>;
export type Row = Record<string, unknown>;
export type Role = 'EMPLOYEE' | 'MANAGER' | 'ADMIN';
export type User = { userId: number; username: string; role: Role; roles: Role[] };
export type Login = { token: string; tokenType: string; expiresIn: number; user: User };
export type NavItem = { id: string; label: string; path: string; requiredRole: Role; children: NavItem[] };
export type Profile = User & { navigation: NavItem[]; permissions: Record<string, boolean> };
export type Page<T = Row> = { content: T[]; page: number; size: number; totalElements: number; totalPages: number; sort: string[] };
export type Choice = { label: string; value: string | number };
export type FieldError = { field: string | null; message: string };

export function errorsFrom(error: unknown): FieldError[] {
  if (!(error instanceof HttpErrorResponse)) return [];
  const body = error.error;
  if (Array.isArray(body?.errors)) return body.errors;
  if (Array.isArray(body?.fieldErrors) && body.fieldErrors.length) return body.fieldErrors;
  return typeof body?.message === 'string' ? [{ field: null, message: body.message }] : [];
}

// APEX: f101 P9999 Login process, export/f101/readable/application/pages/p09999.yaml:281.
// APEX: f101 P2 Employees report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P7 Tasks processes, export/f101/readable/application/pages/p00007.yaml:4093.
// APEX: f101 P19 Workflow actions, export/f101/readable/application/pages/p00019.yaml:2081.
// Every URL below is relative to environment.apiUrl and listed in docs/api-contract.md.
export const endpoints = {
  login: ['POST', '/auth/login'],
  profile: ['GET', '/me'],
  kpis: ['GET', '/dashboard/kpis'],
  departmentDistribution: ['GET', '/dashboard/employees-by-department'],
  hireYear: ['GET', '/dashboard/employees-by-hire-year'],
  jobDistribution: ['GET', '/dashboard/employees-by-job'],
  salaryGrowth: ['GET', '/dashboard/salary-growth'],
  salaryDistribution: ['GET', '/dashboard/salary-distribution'],
  drillDown: ['GET', '/dashboard/drill-down'],
  chartJobs: ['GET', '/charts/employees-by-job'],
  chartAverage: ['GET', '/charts/average-salary-by-job'],
  chartRange: ['GET', '/charts/salary-range-by-job'],
  calendar: ['GET', '/calendar'],
  employees: ['GET', '/employees'],
  employee: ['GET', '/employees/{id}'],
  createEmployee: ['POST', '/employees'],
  saveEmployee: ['PUT', '/employees/{id}'],
  deleteEmployee: ['DELETE', '/employees/{id}'],
  batchEmployees: ['POST', '/employees/batch'],
  hierarchy: ['GET', '/employees/hierarchy'],
  employeeHierarchy: ['GET', '/employees/{id}/hierarchy'],
  employeeDepartment: ['GET', '/employees/{id}/department'],
  employeeJobHistory: ['GET', '/employees/{id}/job-history'],
  departments: ['GET', '/departments'],
  departmentFacets: ['GET', '/departments/facets'],
  department: ['GET', '/departments/{id}'],
  createDepartment: ['POST', '/departments'],
  saveDepartment: ['PUT', '/departments/{id}'],
  deleteDepartment: ['DELETE', '/departments/{id}'],
  locations: ['GET', '/locations'],
  locationFacets: ['GET', '/locations/facets'],
  location: ['GET', '/locations/{id}'],
  createLocation: ['POST', '/locations'],
  saveLocation: ['PUT', '/locations/{id}'],
  deleteLocation: ['DELETE', '/locations/{id}'],
  jobs: ['GET', '/jobs'],
  currentEmployees: ['GET', '/jobs/{id}/current-employees'],
  pastEmployees: ['GET', '/jobs/{id}/past-employees'],
  lov: ['GET', '/lovs/{name}'],
  requests: ['GET', '/requests'],
  request: ['GET', '/requests/{id}'],
  requestHistory: ['GET', '/requests/{id}/history'],
  createRequest: ['POST', '/requests'],
  saveRequest: ['PUT', '/requests/{id}'],
  deleteRequest: ['DELETE', '/requests/{id}'],
  tasks: ['GET', '/tasks'],
  task: ['GET', '/tasks/{id}'],
  claim: ['POST', '/tasks/{id}/claim'],
  release: ['POST', '/tasks/{id}/release'],
  approve: ['POST', '/tasks/{id}/approve'],
  reject: ['POST', '/tasks/{id}/reject'],
  delegate: ['POST', '/tasks/{id}/delegate'],
  priority: ['POST', '/tasks/{id}/priority'],
  dueDate: ['POST', '/tasks/{id}/due-date'],
  cancelTask: ['POST', '/tasks/{id}/cancel'],
  requestInformation: ['POST', '/tasks/{id}/request-information'],
  submitInformation: ['POST', '/tasks/{id}/submit-information'],
  inviteParticipant: ['POST', '/tasks/{id}/invite-participant'],
  removeParticipant: ['POST', '/tasks/{id}/remove-participant'],
  updateParameter: ['POST', '/tasks/{id}/update-parameter'],
  comments: ['GET', '/tasks/{id}/comments'],
  addComment: ['POST', '/tasks/{id}/comments'],
  taskHistory: ['GET', '/tasks/{id}/history'],
  delegates: ['GET', '/tasks/{id}/delegates'],
  workflows: ['GET', '/workflows'],
  workflow: ['GET', '/workflows/{id}'],
  activityAudit: ['GET', '/workflows/{id}/activities/{activityId}/audit'],
  suspend: ['POST', '/workflows/{id}/suspend'],
  resume: ['POST', '/workflows/{id}/resume'],
  terminate: ['POST', '/workflows/{id}/terminate'],
  retry: ['POST', '/workflows/{id}/retry'],
  updateVariable: ['PUT', '/workflows/{id}/variables/{staticId}'],
} as const;
export type Endpoint = keyof typeof endpoints;
export type ReadEndpoint = { [K in Endpoint]: typeof endpoints[K][0] extends 'GET' ? K : never }[Endpoint];

// APEX: f101 P2 Interactive Report, export/f101/readable/application/pages/p00002.yaml:41.
// APEX: f101 P3 Process form Employee Form, export/f101/readable/application/pages/p00003.yaml:976.
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private readonly http: HttpClient) {}

  call<T>(endpoint: Endpoint, options: {
    path?: Record<string, string | number>;
    query?: Query;
    body?: object;
  } = {}) {
    const [method, template] = endpoints[endpoint];
    const path = template.replace(/\{(\w+)\}/g, (_, key: string) => {
      const value = options.path?.[key];
      if (value === undefined) throw new Error(`Missing path parameter ${key} for ${endpoint}`);
      return encodeURIComponent(value);
    });
    let params = new HttpParams();
    for (const [key, values] of Object.entries(options.query ?? {})) {
      for (const value of Array.isArray(values) ? values : [values]) {
        if (value !== '' && value != null) params = params.append(key, String(value));
      }
    }
    return this.http.request<T>(method, environment.apiUrl + path, { params, body: options.body });
  }
}
