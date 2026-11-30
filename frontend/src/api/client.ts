import { tokenStorage } from './tokenStorage';
import type { ApiErrorBody, FieldError, ListQuery, Page, QueryParams } from './types';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '');

/** Error of a failed API call; `status` 0 means the backend could not be reached. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldError[];
  readonly body?: ApiErrorBody;

  constructor(status: number, message: string, body?: ApiErrorBody) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.fieldErrors = body?.fieldErrors ?? [];
  }

  get isValidation(): boolean {
    return this.status === 400;
  }
  get isForbidden(): boolean {
    return this.status === 403;
  }
  get isNotFound(): boolean {
    return this.status === 404;
  }
  get isConflict(): boolean {
    return this.status === 409;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Text to show for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Unexpected error';
}

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/** Registered by the AuthProvider: called when an authenticated call answers 401. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function buildQueryString(params?: QueryParams): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, raw] of Object.entries(params)) {
    for (const value of Array.isArray(raw) ? raw : [raw]) {
      if (value === null || value === undefined || value === '') continue;
      search.append(key, String(value));
    }
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

/** `?page=0&size=20&sort=lastName,desc&search=x` plus the endpoint filters. */
export function listQueryParams(query: ListQuery = {}): QueryParams {
  return {
    page: query.page,
    size: query.size,
    sort: query.sort?.map((s) => `${s.field},${s.direction}`),
    search: query.search,
    ...query.filters,
  };
}

export interface RequestOptions {
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
  /** false: do not send the token and do not treat 401 as "session expired" (login call) */
  auth?: boolean;
}

async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, signal, auth = true } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? tokenStorage.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}${buildQueryString(params)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError(0, 'The server cannot be reached');
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  let payload: unknown;
  try {
    payload = text ? JSON.parse(text) : undefined;
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const errorBody = payload && typeof payload === 'object' ? (payload as ApiErrorBody) : undefined;
    if (response.status === 401 && auth) unauthorizedHandler?.();
    throw new ApiError(response.status, errorBody?.message || response.statusText || `HTTP ${response.status}`, errorBody);
  }
  return payload as T;
}

type ReadOptions = Omit<RequestOptions, 'body'>;
type WriteOptions = Omit<RequestOptions, 'body'>;

/**
 * Typed client of the backend. Paths are relative to the base URL, e.g. `api.get<Dto>('/employees/100')`.
 * The JWT is attached automatically; a 401 signs the user out and the route guard redirects to /login.
 */
export const api = {
  get: <T>(path: string, options?: ReadOptions) => request<T>('GET', path, options),
  /** List endpoint: sends page / size / sort / search / filters as query parameters. */
  getPage: <T>(path: string, query?: ListQuery, options?: Pick<RequestOptions, 'signal'>) =>
    request<Page<T>>('GET', path, { ...options, params: listQueryParams(query) }),
  post: <T>(path: string, body?: unknown, options?: WriteOptions) => request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: WriteOptions) => request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: WriteOptions) => request<T>('PATCH', path, { ...options, body }),
  delete: <T = void>(path: string, options?: ReadOptions) => request<T>('DELETE', path, options),
};
