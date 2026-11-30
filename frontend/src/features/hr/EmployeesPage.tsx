import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function EmployeesPage() {
  return <PagePlaceholder title="Employees" apexPage={2} outlet />;
}
