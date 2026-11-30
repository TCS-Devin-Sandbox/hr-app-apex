import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function RequestsPage() {
  return <PagePlaceholder title="Requests" apexPage={15} outlet />;
}
