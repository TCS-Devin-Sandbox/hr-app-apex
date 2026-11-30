import { Outlet } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import { PageHeader } from '../components/PageHeader';

interface PagePlaceholderProps {
  title: string;
  apexPage: number;
  /** list pages that own overlay routes (form dialog / drawer) must render an <Outlet /> */
  outlet?: boolean;
}

/** Stand-in of a page that its feature slice has not built yet. Replace the whole page file. */
export function PagePlaceholder({ title, apexPage, outlet }: PagePlaceholderProps) {
  return (
    <>
      <PageHeader title={title} />
      <Alert severity="info">
        {title} (APEX page {apexPage}) is not implemented yet.
      </Alert>
      {outlet && <Outlet />}
    </>
  );
}
