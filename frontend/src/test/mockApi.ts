import { vi } from 'vitest';
import type { ApiErrorBody, FieldError } from '../api/types';

export interface MockRequest {
  method: string;
  /** path below the API base URL, e.g. `/employees/100` */
  path: string;
  /** query parameters; use `query.getAll('sort')` for repeated ones */
  query: URLSearchParams;
  /** parsed JSON body */
  body: unknown;
  headers: Record<string, string>;
}

/** What a handler answers: a JSON value (status 200), `undefined` (204) or `apiError(...)`. */
export type MockHandler = (request: MockRequest) => unknown;

class MockErrorResponse {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody,
  ) {}
}

/** Error answer with the body of the backend (`ApiError`). */
export function apiError(status: number, message: string, fieldErrors: FieldError[] = []): MockErrorResponse {
  return new MockErrorResponse(status, { timestamp: '2024-03-01T10:15:30Z', status, error: 'Error', message, path: '', fieldErrors });
}

export interface MockApi {
  /** every request received, oldest first */
  requests: MockRequest[];
  /** requests of one route, e.g. `calls('GET /employees')` */
  calls(route: string): MockRequest[];
  /** adds or replaces a handler */
  on(route: string, handler: MockHandler): void;
}

function matches(pattern: string, path: string): boolean {
  const a = pattern.split('/');
  const b = path.split('/');
  return a.length === b.length && a.every((segment, index) => segment.startsWith(':') || segment === b[index]);
}

/**
 * Replaces `fetch` for one test (undone automatically after the test). Routes are
 * `'<METHOD> <path below /api>'`, `:name` matches one segment: `{ 'GET /employees/:id': () => dto }`.
 * A request without a handler answers 404 and fails loudly in the console.
 */
export function mockApi(handlers: Record<string, MockHandler> = {}): MockApi {
  const routes = new Map<string, MockHandler>(Object.entries(handlers));
  const requests: MockRequest[] = [];
  const routeOf = (request: MockRequest) => [...routes.keys()].find((route) => {
    const [method, pattern] = route.split(' ');
    return method === request.method && matches(pattern, request.path);
  });

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost');
    const request: MockRequest = {
      method: (init?.method ?? 'GET').toUpperCase(),
      path: url.pathname.replace(/^\/api/, ''),
      query: url.searchParams,
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    requests.push(request);
    const route = routeOf(request);
    if (!route) {
      console.error(`mockApi: no handler for ${request.method} ${request.path}`);
      return new Response(JSON.stringify(apiError(404, 'No handler').body), { status: 404 });
    }
    const result = await routes.get(route)!(request);
    if (result instanceof MockErrorResponse) return new Response(JSON.stringify(result.body), { status: result.status });
    if (result === undefined) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', fetchMock);

  return {
    requests,
    calls: (route) => requests.filter((request) => routeOf(request) === route),
    on: (route, handler) => void routes.set(route, handler),
  };
}
