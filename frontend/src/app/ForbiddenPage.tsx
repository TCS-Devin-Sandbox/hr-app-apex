import Alert from '@mui/material/Alert';
import { PageHeader } from '../components/PageHeader';

/** Shown by `RequireRole` when the role of the user does not allow the route. */
export function ForbiddenPage() {
  return (
    <>
      <PageHeader title="Access denied" />
      <Alert severity="warning">You are not authorized to view this page.</Alert>
    </>
  );
}
