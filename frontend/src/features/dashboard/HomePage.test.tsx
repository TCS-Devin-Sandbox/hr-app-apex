import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { apiError, pageOf, renderRoutes, renderWithProviders } from '../../test';
import type { MockHandler } from '../../test';
import { groupOther } from './chartParts';
import DrillDownPage from './DrillDownPage';
import HomePage, { salaryGrowthRows } from './HomePage';

const handlers: Record<string, MockHandler> = {
  'GET /dashboard/kpis': () => [
    { title: 'Total Employees', value: '107', icon: 'fa fa-users', link: null },
    { title: 'Departments', value: '11', icon: 'fa fa-building-o', link: null },
    { title: 'Average Salary', value: '$6,462', icon: 'fa fa-money-bag', link: null },
    { title: 'New Hires This Year', value: '0', icon: 'fa fa-briefcase', link: null },
  ],
  'GET /dashboard/employees-by-department': () => [
    { departmentId: 50, departmentName: 'Shipping', totalEmployees: 45 },
    { departmentId: 80, departmentName: 'Sales', totalEmployees: 34 },
    { departmentId: 10, departmentName: 'Administration', totalEmployees: 1 },
  ],
  'GET /dashboard/employees-by-hire-year': () => [
    { year: 2014, totalEmployees: 10 },
    { year: 2015, totalEmployees: 29 },
  ],
  'GET /dashboard/employees-by-job': () => [
    { jobId: 'AD_PRES', jobTitle: 'President', totalEmployees: 1 },
    { jobId: 'SA_REP', jobTitle: 'Sales Representative', totalEmployees: 30 },
    { jobId: 'ST_CLERK', jobTitle: 'Stock Clerk', totalEmployees: 20 },
  ],
  'GET /dashboard/salary-growth': () => [
    { departmentId: 100, departmentName: 'Finance', points: [{ year: 2023, sumSalary: null, cumulativeSalary: 0 }, { year: 2024, sumSalary: 12008, cumulativeSalary: 12008 }] },
    { departmentId: 60, departmentName: 'IT', points: [{ year: 2023, sumSalary: 9000, cumulativeSalary: 9000 }, { year: 2024, sumSalary: 6000, cumulativeSalary: 15000 }] },
  ],
  'GET /dashboard/salary-distribution': () => [{ departmentName: 'Finance', minSalary: 6900, maxSalary: 12008, medianSalary: 8000, averageSalary: 8601 }],
};

describe('HomePage', () => {
  it('shows the KPI cards in the order of the backend, without links', async () => {
    renderWithProviders(<HomePage />, { api: handlers });
    const cards = within(await screen.findByRole('list', { name: 'KPI Cards' })).getAllByRole('listitem');
    expect(cards.map((card) => card.textContent)).toEqual(['Total Employees107', 'Departments11', 'Average Salary$6,462', 'New Hires This Year0']);
    expect(within(cards[0]).queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders the five chart regions with their data', async () => {
    renderWithProviders(<HomePage />, { api: handlers });
    const hireDates = await screen.findByRole('table', { name: 'Employees by Hire Date data' });
    expect(within(hireDates).getByRole('row', { name: '2015 29' })).toBeInTheDocument();
    for (const title of [
      'Employees Distribution by Department',
      'Employees by Hire Date',
      'Employees Distribution by Job Title',
      'Salary Growth Over the Years by Department',
      'Salary Distribution by Department',
    ]) {
      expect(screen.getByRole('region', { name: title })).toBeInTheDocument();
    }
    const growth = await screen.findByRole('table', { name: 'Salary Growth Over the Years by Department data' });
    expect(within(growth).getByRole('row', { name: 'Year Finance IT' })).toBeInTheDocument();
    expect(within(growth).getByRole('row', { name: '2024 12008 15000' })).toBeInTheDocument();
    const distribution = await screen.findByRole('table', { name: 'Salary Distribution by Department data' });
    expect(within(distribution).getByRole('row', { name: 'Finance 6900 12008' })).toBeInTheDocument();
  });

  it('links department slices to the drill-down and groups small slices as Other', async () => {
    renderWithProviders(<HomePage />, { api: handlers });
    const legend = await screen.findByRole('list', { name: 'Departments' });
    expect(within(legend).getByRole('link', { name: 'Shipping' })).toHaveAttribute('href', '/drill-down?departmentId=50');
    // Administration is 1 of 80 employees: below the 4 % threshold
    expect(within(legend).queryByText('Administration')).not.toBeInTheDocument();
    expect(within(legend).getByText('Other')).toBeInTheDocument();
    expect(within(legend).queryByRole('link', { name: 'Other' })).not.toBeInTheDocument();
  });

  it('opens the drill-down of a job from the legend', async () => {
    const { user, router } = renderWithProviders(<HomePage />, {
      path: '/',
      routes: [{ path: '/drill-down', element: <div>drill down</div> }],
      api: handlers,
    });
    const legend = await screen.findByRole('list', { name: 'Job titles' });
    await user.click(within(legend).getByRole('link', { name: 'Sales Representative' }));
    expect(await screen.findByText('drill down')).toBeInTheDocument();
    expect(router.state.location.pathname + router.state.location.search).toBe('/drill-down?jobId=SA_REP');
  });

  it('renders the overlay route through its outlet', async () => {
    const api = { ...handlers, 'GET /dashboard/drill-down': () => pageOf([{ employeeId: 150, firstName: 'Peter', lastName: 'Tucker' }]) };
    renderRoutes([{ path: '/', element: <HomePage />, children: [{ path: 'drill-down', element: <DrillDownPage /> }] }], { route: '/drill-down?jobId=SA_REP', api });
    expect(await screen.findByRole('dialog', { name: 'Employee Drill Down' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Tucker' })).toBeInTheDocument();
  });

  it('shows the error of one region without hiding the others', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(<HomePage />, { api: { ...handlers, 'GET /dashboard/employees-by-hire-year': () => apiError(500, 'Boom') } });
    expect(await screen.findByText('Boom')).toBeInTheDocument();
    expect(await screen.findByRole('list', { name: 'KPI Cards' })).toBeInTheDocument();
  });

  it('shows "No data found." for an empty chart', async () => {
    renderWithProviders(<HomePage />, { api: { ...handlers, 'GET /dashboard/salary-distribution': () => [] } });
    const region = await screen.findByRole('region', { name: 'Salary Distribution by Department' });
    expect(await within(region).findByText('No data found.')).toBeInTheDocument();
  });

  it('draws the charts once the region has a width', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    const { container } = renderWithProviders(<HomePage />, { api: handlers });
    await screen.findByRole('table', { name: 'Salary Distribution by Department data' });
    await screen.findByRole('table', { name: 'Salary Growth Over the Years by Department data' });
    await screen.findByRole('list', { name: 'Job titles' });
    expect(container.querySelectorAll('.recharts-wrapper')).toHaveLength(5);
  });
});

describe('groupOther', () => {
  it('keeps slices at or above the threshold and sums the rest', () => {
    const slices = [
      { key: 'a', label: 'A', value: 95 },
      { key: 'b', label: 'B', value: 4 },
      { key: 'c', label: 'C', value: 1 },
    ];
    expect(groupOther(slices, 0.04)).toEqual([slices[0], slices[1], { key: '__other__', label: 'Other', value: 1 }]);
    expect(groupOther(slices, 0)).toEqual(slices);
  });
});

describe('salaryGrowthRows', () => {
  it('pivots the series by year, ascending, gaps as zero', () => {
    expect(
      salaryGrowthRows([
        { departmentName: 'Finance', points: [{ year: 2024, cumulativeSalary: 5 }, { year: 2023 }] },
        { departmentName: 'IT', points: [{ year: 2024, cumulativeSalary: 7 }] },
      ]),
    ).toEqual([
      { year: 2023, Finance: 0, IT: 0 },
      { year: 2024, Finance: 5, IT: 7 },
    ]);
  });
});
