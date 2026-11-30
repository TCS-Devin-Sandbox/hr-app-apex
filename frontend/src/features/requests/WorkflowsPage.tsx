import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function WorkflowsPage() {
  return <PagePlaceholder title="Workflows" apexPage={18} outlet />;
}
