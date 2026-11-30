import { PagePlaceholder } from '../../app/PagePlaceholder';

// Owns overlay routes (see app/routes.tsx): keep rendering <Outlet /> when replacing this placeholder.
export default function HomePage() {
  return <PagePlaceholder title="Home" apexPage={1} outlet />;
}
