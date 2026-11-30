import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { pageOf, renderWithProviders } from '../../test';
import type { LocationPoint } from './api';
import DepartmentFormPage from './DepartmentFormPage';
import DepartmentsPage from './DepartmentsPage';
import JobsPage from './JobsPage';
import LocationFormPage from './LocationFormPage';
import LocationsPage from './LocationsPage';
import { lovHandlers } from './testData';

// leaflet needs a real layout engine; the map is replaced by a list of its points
vi.mock('./LocationsMap', () => ({
  default: ({ points, onSelect }: { points: LocationPoint[]; onSelect: (id: number) => void }) => (
    <ul>
      {points.map((point, index) => (
        <li key={index}>
          <button type="button" onClick={() => onSelect(point.locationId!)}>
            {point.tooltip}
          </button>
        </li>
      ))}
    </ul>
  ),
}));

describe('DepartmentsPage', () => {
  const handlers = {
    ...lovHandlers,
    'GET /departments': () => pageOf([{ departmentId: 60, title: 'IT', subtitle: 'Southlake, Texas', body: 'Alexander Hunold' }]),
    'GET /departments/facets': () => ({ city: [{ value: 'Southlake', count: 1 }, { value: 'Seattle', count: 3 }], countryId: [{ value: 'US', count: 4 }] }),
    'GET /departments/:id': () => ({ departmentId: 60, departmentName: 'IT', managerId: 100, locationId: 1700, rowVersion: 'd1' }),
    'PUT /departments/:id': () => ({}),
  };
  const routes = [{ path: '/departments', element: <DepartmentsPage />, children: [{ path: ':id/edit', element: <DepartmentFormPage /> }] }];

  it('sends search and facets to the backend and has no Create button', async () => {
    const { user, api } = renderWithProviders(<div />, { path: '/none', route: '/departments', routes, api: handlers });
    expect(await screen.findByRole('link', { name: 'IT' })).toHaveAttribute('href', '/departments/60/edit');
    expect(screen.queryByRole('link', { name: 'Create' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Create' })).not.toBeInTheDocument();

    await user.click(await screen.findByRole('checkbox', { name: /Seattle/ }));
    await waitFor(() => expect(api.calls('GET /departments').at(-1)?.query.getAll('city')).toEqual(['Seattle']));
    expect(api.calls('GET /departments/facets').at(-1)?.query.getAll('city')).toEqual(['Seattle']);

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'it{Enter}');
    await waitFor(() => expect(api.calls('GET /departments').at(-1)?.query.get('search')).toBe('it'));
    expect(api.calls('GET /departments').at(-1)?.query.getAll('sort')).toEqual(['departmentName,asc']);

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(api.calls('GET /departments').at(-1)?.query.getAll('city')).toEqual([]));
  });

  it('edits a department with the loaded rowVersion', async () => {
    const { user, api, router } = renderWithProviders(<div />, { path: '/none', route: '/departments/60/edit', routes, api: handlers });
    const name = await screen.findByRole('textbox', { name: /^Department Name/ });
    await waitFor(() => expect(name).toHaveValue('IT'));
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Apply Changes' }));
    expect(await screen.findByText('Department Name must have some value.')).toBeInTheDocument();
    await user.type(name, 'Information Technology');
    await user.click(screen.getByRole('button', { name: 'Apply Changes' }));
    await waitFor(() => expect(api.calls('PUT /departments/:id')).toHaveLength(1));
    expect(api.calls('PUT /departments/:id')[0].body).toEqual({ departmentName: 'Information Technology', managerId: 100, locationId: 1700, rowVersion: 'd1' });
    await waitFor(() => expect(router.state.location.pathname).toBe('/departments'));
  });
});

describe('LocationsPage', () => {
  const handlers = {
    ...lovHandlers,
    'GET /locations': () => pageOf([{ locationId: 1700, tooltip: '2004 Charade Rd, Seattle', latitude: 47.6, longitude: -122.3 }]),
    'GET /locations/facets': () => ({ departmentName: [{ value: 'Executive', count: 1 }] }),
    'POST /locations': () => ({}),
  };
  const routes = [
    {
      path: '/locations',
      element: <LocationsPage />,
      children: [
        { path: 'new', element: <LocationFormPage /> },
        { path: ':id/edit', element: <LocationFormPage /> },
      ],
    },
  ];

  it('shows the points of the backend result and opens the form from a point', async () => {
    const { user, api, router } = renderWithProviders(<div />, {
      path: '/none',
      route: '/locations',
      routes,
      api: { ...handlers, 'GET /locations/:id': () => ({ locationId: 1700, city: 'Seattle', rowVersion: 'l1' }) },
    });
    const point = await screen.findByRole('button', { name: '2004 Charade Rd, Seattle' });
    await user.click(await screen.findByRole('checkbox', { name: /Executive/ }));
    await waitFor(() => expect(api.calls('GET /locations').at(-1)?.query.getAll('departmentName')).toEqual(['Executive']));
    await user.click(point);
    await waitFor(() => expect(router.state.location.pathname).toBe('/locations/1700/edit'));
    await waitFor(async () => expect(await screen.findByLabelText(/^City/)).toHaveValue('Seattle'));
  });

  it('creates a location: City is required, blanks are sent as null', async () => {
    const { user, api } = renderWithProviders(<div />, { path: '/none', route: '/locations/new', routes, api: handlers });
    await user.click(await screen.findByRole('button', { name: 'Create' }));
    expect(await screen.findByText('City must have some value.')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^City/), 'Pune');
    await user.type(screen.getByLabelText(/^Latitude/), '18.52');
    await user.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(api.calls('POST /locations')).toHaveLength(1));
    expect(api.calls('POST /locations')[0].body).toMatchObject({ city: 'Pune', latitude: 18.52, streetAddress: null, countryId: null });
  });
});

describe('JobsPage', () => {
  it('selects the first job and loads the employees of the selected job', async () => {
    const { user, api } = renderWithProviders(<JobsPage />, {
      route: '/jobs',
      api: {
        'GET /jobs': () =>
          pageOf([
            { jobId: 'AD_PRES', jobTitle: 'President', currentEmployees: 1, pastEmployees: 0, minSalary: 20080 },
            { jobId: 'IT_PROG', jobTitle: 'Programmer', currentEmployees: 5, pastEmployees: 1 },
          ]),
        'GET /jobs/:id/current-employees': ({ path }: { path: string }) =>
          pageOf(path.includes('IT_PROG') ? [{ employeeId: 103, firstName: 'Alexander', lastName: 'Hunold' }] : [{ employeeId: 100, firstName: 'Steven', lastName: 'King' }]),
        'GET /jobs/:id/past-employees': () => pageOf([{ employeeId: 200, firstName: 'Jennifer', lastName: 'Whalen', startDate: '2005-09-17' }]),
      },
    });
    expect(await screen.findByText('King')).toBeInTheDocument();
    expect(api.calls('GET /jobs').at(-1)?.query.get('size')).toBe('10');

    await user.click(screen.getByText('Programmer'));
    expect(await screen.findByText('Hunold')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Past Employees' }));
    expect(await screen.findByText('Whalen')).toBeInTheDocument();
    expect(api.calls('GET /jobs/:id/past-employees').at(-1)?.path).toBe('/jobs/IT_PROG/past-employees');
  });
});
