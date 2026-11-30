import { describe, expect, it } from 'vitest';
import { mockApi, apiError } from '../test';
import { ApiError, api, buildQueryString, listQueryParams } from './client';
import { tokenStorage } from './tokenStorage';

describe('api client', () => {
  it('builds list query strings: repeated sort, filters, dropped empty values', () => {
    const params = listQueryParams({
      page: 2,
      size: 50,
      sort: [
        { field: 'lastName', direction: 'desc' },
        { field: 'employeeId', direction: 'asc' },
      ],
      search: '',
      filters: { departmentId: [10, 20], jobId: null, drillDown: true },
    });
    expect(buildQueryString(params)).toBe('?page=2&size=50&sort=lastName%2Cdesc&sort=employeeId%2Casc&departmentId=10&departmentId=20&drillDown=true');
  });

  it('attaches the JWT and JSON body', async () => {
    tokenStorage.set('abc');
    const backend = mockApi({ 'PUT /employees/:id': (request) => request.body });
    await expect(api.put('/employees/100', { lastName: 'King' })).resolves.toEqual({ lastName: 'King' });
    const [request] = backend.requests;
    expect(request.headers.Authorization).toBe('Bearer abc');
    expect(request.headers['Content-Type']).toBe('application/json');
  });

  it('returns undefined for 204 and throws ApiError with the field errors', async () => {
    mockApi({
      'DELETE /employees/:id': () => undefined,
      'POST /employees': () => apiError(400, 'Validation failed', [{ field: 'lastName', message: 'must not be blank' }]),
    });
    await expect(api.delete('/employees/100', { params: { rowVersion: 'x' } })).resolves.toBeUndefined();
    const error = await api.post('/employees', {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message: 'Validation failed', isValidation: true, fieldErrors: [{ field: 'lastName', message: 'must not be blank' }] });
  });
});
