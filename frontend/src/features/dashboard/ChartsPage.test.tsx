import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { apiError, renderWithProviders } from '../../test';
import ChartsPage from './ChartsPage';

const handlers = {
  'GET /charts/employees-by-job': () => [
    { jobTitle: 'Programmer', employeeCount: 5 },
    { jobTitle: 'Sales Representative', employeeCount: 30 },
    { jobTitle: 'President', employeeCount: 1 },
  ],
  'GET /charts/average-salary-by-job': () => [
    { jobTitle: 'Programmer', averageSalary: 5760 },
    { jobTitle: 'Sales Representative', averageSalary: 8350.4 },
  ],
  'GET /charts/salary-range-by-job': () => [
    { jobTitle: 'Programmer', minSalary: 4000, maxSalary: 10000 },
    { jobTitle: 'President', minSalary: 20080, maxSalary: 40000 },
  ],
};

describe('ChartsPage', () => {
  it('renders the four chart regions of page 9', async () => {
    const { api } = renderWithProviders(<ChartsPage />, { route: '/jobs/charts', api: handlers });
    expect(await screen.findByRole('heading', { level: 1, name: 'Charts' })).toBeInTheDocument();
    for (const title of ['Percentage of Employees by Job Title', 'Average Salary by Job Title', 'Salary Range for Each Job', 'Minimum and Maximum Salary for Each Job Title']) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    }
    const average = await screen.findByRole('table', { name: 'Average Salary by Job Title data' });
    expect(within(average).getByRole('row', { name: 'Sales Representative 8,350' })).toBeInTheDocument();
    const line = await screen.findByRole('table', { name: 'Salary Range for Each Job data' });
    expect(within(line).getByRole('row', { name: 'Job Title Min Max' })).toBeInTheDocument();
    expect(within(line).getByRole('row', { name: 'President 20080 40000' })).toBeInTheDocument();
    const range = await screen.findByRole('table', { name: 'Minimum and Maximum Salary for Each Job Title data' });
    expect(within(range).getByRole('row', { name: 'Programmer 4000 10000' })).toBeInTheDocument();
    // regions 30 and 40 share one request
    expect(api.calls('GET /charts/salary-range-by-job')).toHaveLength(1);
  });

  it('shows percentages, groups slices under 4 % as Other and has no links', async () => {
    renderWithProviders(<ChartsPage />, { route: '/jobs/charts', api: handlers });
    const legend = await screen.findByRole('list', { name: 'Job titles' });
    const items = within(legend).getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toEqual(['Programmer 5 (13.9%)', 'Sales Representative 30 (83.3%)', 'Other 1 (2.8%)']);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows a load error with Retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let fail = true;
    const { user } = renderWithProviders(<ChartsPage />, {
      route: '/jobs/charts',
      api: { ...handlers, 'GET /charts/average-salary-by-job': () => (fail ? apiError(500, 'Chart failed') : handlers['GET /charts/average-salary-by-job']()) },
    });
    expect(await screen.findByText('Chart failed')).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('table', { name: 'Average Salary by Job Title data' })).toBeInTheDocument();
  });

  it('draws the charts once the region has a width', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    const { container } = renderWithProviders(<ChartsPage />, { route: '/jobs/charts', api: handlers });
    await screen.findByRole('table', { name: 'Minimum and Maximum Salary for Each Job Title data' });
    await screen.findByRole('table', { name: 'Average Salary by Job Title data' });
    await screen.findByRole('list', { name: 'Job titles' });
    expect(container.querySelectorAll('.recharts-wrapper')).toHaveLength(4);
  });
});
