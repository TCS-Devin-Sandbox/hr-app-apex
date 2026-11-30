import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function TasksPage() {
  return <PagePlaceholder title="Tasks" apexPage={21} outlet />;
}
