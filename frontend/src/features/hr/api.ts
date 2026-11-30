import { api, type ListQuery, type QueryParams, type Schemas } from '../../api';

export type Employee = Schemas['EmployeeDto'];
export type EmployeeRequest = Schemas['EmployeeRequest'];
export type EmployeeGridRow = Schemas['EmployeeGridRow'];
export type EmployeeBatchRequest = Schemas['EmployeeBatchRequest'];
export type EmployeeBatchResponse = Schemas['EmployeeBatchResponse'];
export type EmployeeDepartment = Schemas['EmployeeDepartment'];
export type ChainNode = Schemas['ChainNode'];
export type JobHistoryRow = Schemas['JobHistoryRow'];
/** Node of `/employees/hierarchy`; `status` 0 leaf, 1 root, -1 other (page 4). */
export type HierarchyNode = Omit<Schemas['HierarchyNode'], 'children'> & { children?: HierarchyNode[] | null };
export type DepartmentCard = Schemas['DepartmentCard'];
export type Department = Schemas['DepartmentDto'];
export type DepartmentRequest = Schemas['DepartmentRequest'];
export type LocationPoint = Schemas['LocationPoint'];
export type Location = Schemas['LocationDto'];
export type LocationRequest = Schemas['LocationRequest'];
export type Job = Schemas['JobDto'];
export type CurrentEmployee = Schemas['CurrentEmployee'];
export type PastEmployee = Schemas['PastEmployee'];
export type FacetValue = Schemas['FacetValue'];
export type Facets = Record<string, FacetValue[]>;

export const employeeKeys = {
  list: ['employees'] as const,
  one: (id: number) => ['employees', 'one', id] as const,
  hierarchy: ['employees', 'hierarchy'] as const,
  chain: (id: number) => ['employees', 'one', id, 'hierarchy'] as const,
  department: (id: number) => ['employees', 'one', id, 'department'] as const,
  jobHistory: (id: number) => ['employees', 'one', id, 'job-history'] as const,
};
export const departmentKeys = {
  list: ['departments'] as const,
  facets: ['departments', 'facets'] as const,
  one: (id: number) => ['departments', 'one', id] as const,
};
export const locationKeys = {
  list: ['locations'] as const,
  facets: ['locations', 'facets'] as const,
  one: (id: number) => ['locations', 'one', id] as const,
};
export const jobKeys = {
  list: ['jobs'] as const,
  currentEmployees: (jobId: string) => ['jobs', jobId, 'current-employees'] as const,
  pastEmployees: (jobId: string) => ['jobs', jobId, 'past-employees'] as const,
};

// employees (pages 2, 3, 4, 5, 22)
export const fetchEmployees = (query: ListQuery, signal?: AbortSignal) => api.getPage<Employee>('/employees', query, { signal });
export const fetchEmployee = (id: number, signal?: AbortSignal) => api.get<Employee>(`/employees/${id}`, { signal });
export const createEmployee = (body: EmployeeRequest) => api.post<Employee>('/employees', body);
export const updateEmployee = (id: number, body: EmployeeRequest) => api.put<Employee>(`/employees/${id}`, body);
export const deleteEmployee = (id: number, rowVersion: string | null | undefined) => api.delete(`/employees/${id}`, { params: { rowVersion } });
export const saveEmployeeBatch = (body: EmployeeBatchRequest) => api.post<EmployeeBatchResponse>('/employees/batch', body);
export const fetchHierarchy = (signal?: AbortSignal) => api.get<HierarchyNode[]>('/employees/hierarchy', { signal });
export const fetchEmployeeChain = (id: number, signal?: AbortSignal) => api.get<ChainNode[]>(`/employees/${id}/hierarchy`, { signal });
/** 204 (undefined) when the inner joins of the page-5 report give no row. */
export const fetchEmployeeDepartment = (id: number, signal?: AbortSignal) =>
  api.get<EmployeeDepartment | undefined>(`/employees/${id}/department`, { signal }).then((row) => row ?? null);
export const fetchJobHistory = (id: number, signal?: AbortSignal) => api.get<JobHistoryRow[]>(`/employees/${id}/job-history`, { signal });

// departments (pages 6, 13)
export const fetchDepartments = (query: ListQuery, signal?: AbortSignal) => api.getPage<DepartmentCard>('/departments', query, { signal });
export const fetchDepartmentFacets = (params: QueryParams, signal?: AbortSignal) => api.get<Facets>('/departments/facets', { params, signal });
export const fetchDepartment = (id: number, signal?: AbortSignal) => api.get<Department>(`/departments/${id}`, { signal });
export const createDepartment = (body: DepartmentRequest) => api.post<Department>('/departments', body);
export const updateDepartment = (id: number, body: DepartmentRequest) => api.put<Department>(`/departments/${id}`, body);
export const deleteDepartment = (id: number, rowVersion: string | null | undefined) => api.delete(`/departments/${id}`, { params: { rowVersion } });

// locations (pages 11, 14)
export const fetchLocations = (query: ListQuery, signal?: AbortSignal) => api.getPage<LocationPoint>('/locations', query, { signal });
export const fetchLocationFacets = (params: QueryParams, signal?: AbortSignal) => api.get<Facets>('/locations/facets', { params, signal });
export const fetchLocation = (id: number, signal?: AbortSignal) => api.get<Location>(`/locations/${id}`, { signal });
export const createLocation = (body: LocationRequest) => api.post<Location>('/locations', body);
export const updateLocation = (id: number, body: LocationRequest) => api.put<Location>(`/locations/${id}`, body);
export const deleteLocation = (id: number, rowVersion: string | null | undefined) => api.delete(`/locations/${id}`, { params: { rowVersion } });

// job titles (page 8)
export const fetchJobs = (query: ListQuery, signal?: AbortSignal) => api.getPage<Job>('/jobs', query, { signal });
export const fetchCurrentEmployees = (jobId: string, query: ListQuery, signal?: AbortSignal) =>
  api.getPage<CurrentEmployee>(`/jobs/${encodeURIComponent(jobId)}/current-employees`, query, { signal });
export const fetchPastEmployees = (jobId: string, query: ListQuery, signal?: AbortSignal) =>
  api.getPage<PastEmployee>(`/jobs/${encodeURIComponent(jobId)}/past-employees`, query, { signal });
