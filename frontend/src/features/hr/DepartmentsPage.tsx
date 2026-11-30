import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function DepartmentsPage() {
  return <PagePlaceholder title="Departments" apexPage={6} outlet />;
}
