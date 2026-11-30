import type { components } from './schema';

/**
 * Backend DTOs, generated from the backend's OpenAPI document (`npm run gen:api`).
 * Use `Schemas['EmployeeDto']` etc. Every generated property is optional because the backend
 * records carry no `required` metadata: a missing value arrives as JSON `null`, so test with `== null`.
 */
export type Schemas = components['schemas'];

export type Role = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

/** User of the JWT (`/api/auth/login`, `/api/auth/me`). */
export interface UserInfo {
  userId: number;
  username: string;
  role: Role;
  /** the role and every role it includes (ADMIN: ADMIN, MANAGER, EMPLOYEE) */
  roles: Role[];
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: UserInfo;
}

/** Page envelope of every list endpoint. */
export interface Page<T> {
  content: T[];
  /** zero-based */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  sort: string[];
}

export interface FieldError {
  field: string;
  message: string;
}

/** The one error body of the API. */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors: FieldError[];
}

/** Entry of `/api/lovs/{name}`. */
export interface LovItem {
  value: string | number;
  label: string;
}

export type LovName =
  | 'managers'
  | 'employees'
  | 'departments'
  | 'jobs'
  | 'locations'
  | 'countries'
  | 'request-reasons'
  | 'task-priorities'
  | 'task-states'
  | 'workflow-states';

export type SortDirection = 'asc' | 'desc';

export interface SortItem {
  field: string;
  direction: SortDirection;
}

export type QueryValue = string | number | boolean | null | undefined;

/** Query parameters; arrays become repeated parameters, null / undefined / '' are dropped. */
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

/** Paging, sorting and search parameters shared by all list endpoints, plus endpoint filters. */
export interface ListQuery {
  page?: number;
  size?: number;
  sort?: SortItem[];
  search?: string;
  filters?: QueryParams;
}
