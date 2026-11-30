import { Link, Outlet, useLocation } from 'react-router-dom';
import EditOutlined from '@mui/icons-material/EditOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { useAuth } from '../../auth';
import { DataTable, type DataTableColumn, type DataTableFilter } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { formatIsoDate } from '../../lib/format';
import { employeeKeys, fetchEmployees, type Employee } from './api';
import { formatSalary } from './format';

const FILTERS: DataTableFilter[] = [
  { name: 'departmentId', label: 'Department', type: 'select', lov: 'departments' },
  { name: 'jobId', label: 'Job', type: 'select', lov: 'jobs' },
  { name: 'managerId', label: 'Manager', type: 'select', lov: 'managers' },
  { name: 'hireDateFrom', label: 'Hire Date from', type: 'date', width: 160 },
  { name: 'hireDateTo', label: 'Hire Date to', type: 'date', width: 160 },
];

/** APEX page 2, Employees: the columns of the default report "Primary Report", in its order. */
export default function EmployeesPage() {
  const { can } = useAuth();
  const canEdit = can('employees.edit');
  const { search } = useLocation();

  const columns: DataTableColumn<Employee>[] = [
    ...(canEdit
      ? [
          {
            field: 'edit',
            header: 'Edit',
            width: 56,
            csvValue: () => '',
            render: (row: Employee) => (
              <IconButton component={Link} to={{ pathname: `/employees/${row.employeeId}/edit`, search }} size="small" aria-label="Edit" title="Edit">
                <EditOutlined fontSize="small" />
              </IconButton>
            ),
          },
        ]
      : []),
    {
      field: 'details',
      header: 'Details',
      width: 64,
      csvValue: () => '',
      render: (row) => (
        <IconButton component={Link} to={`/employees/${row.employeeId}`} size="small" aria-label="Details" title="Details">
          <VisibilityOutlined fontSize="small" />
        </IconButton>
      ),
    },
    { field: 'employeeId', header: 'Employee ID', sortable: true },
    { field: 'firstName', header: 'First Name', sortable: true },
    { field: 'lastName', header: 'Last Name', sortable: true },
    { field: 'email', header: 'Email', sortable: true },
    { field: 'departmentName', header: 'Department', sortable: true },
    { field: 'jobTitle', header: 'Job', sortable: true },
    { field: 'hireDate', header: 'Hire Date', sortable: true, render: (row) => formatIsoDate(row.hireDate) },
    { field: 'salary', header: 'Salary', sortable: true, align: 'right', render: (row) => formatSalary(row.salary) },
  ];

  return (
    <>
      <PageHeader title="Employees" />
      <DataTable<Employee>
        label="Employees"
        queryKey={employeeKeys.list}
        fetchPage={fetchEmployees}
        getRowId={(row) => row.employeeId!}
        columns={columns}
        filterDefs={FILTERS}
        syncUrl
        csvFileName="employees.csv"
        toolbar={
          canEdit && (
            <Button component={Link} to={{ pathname: '/employees/new', search }} variant="contained">
              Create
            </Button>
          )
        }
      />
      <Outlet />
    </>
  );
}
