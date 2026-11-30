import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import { DataTable } from '../../components/DataTable';
import { FormDialog } from '../../components/form';
import { formatIsoDate } from '../../lib/format';
import { dashboardKeys, fetchDrillDown, type DrillDownEmployee } from './api';

/**
 * APEX page 10 "Employee Drill Down": modal report over Home, opened by a slice of the department
 * donut (`?departmentId=`) or of the job pie (`?jobId=`). Search bar, no Actions menu, 10 rows per page.
 */
export default function DrillDownPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // P10_DEPARTMENT_ID / P10_JOB_ID: null unless passed in the URL
  const departmentId = params.get('departmentId') || undefined;
  const jobId = params.get('jobId') || undefined;

  const close = () => navigate('/');

  return (
    <FormDialog title="Employee Drill Down" maxWidth="lg" onClose={close} actions={<Button onClick={close}>Close</Button>}>
      <DataTable<DrillDownEmployee>
        label="Employee Drill Down"
        queryKey={dashboardKeys.drillDown}
        fetchPage={fetchDrillDown}
        getRowId={(row) => row.employeeId!}
        filters={{ departmentId, jobId }}
        defaultPageSize={10}
        columns={[
          { field: 'firstName', header: 'First Name', sortable: true },
          { field: 'lastName', header: 'Last Name', sortable: true },
          { field: 'departmentName', header: 'Department', sortable: true },
          { field: 'jobTitle', header: 'Job', sortable: true },
          { field: 'hireDate', header: 'Hire Date', sortable: true, render: (row) => formatIsoDate(row.hireDate) },
          { field: 'email', header: 'Email', sortable: true },
        ]}
      />
    </FormDialog>
  );
}
