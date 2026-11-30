import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function LocationsPage() {
  return <PagePlaceholder title="Locations" apexPage={11} outlet />;
}
