import { Link } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { PageHeader } from '../components/PageHeader';

/** Unknown route, or an unknown id (pages render it for a 404 of the API, DISCOVERY U7). */
export function NotFoundPage({ message = 'The page you requested does not exist.' }: { message?: string }) {
  return (
    <>
      <PageHeader title="Not found" />
      <Alert severity="info" action={<Button component={Link} to="/" color="inherit" size="small">Home</Button>}>
        {message}
      </Alert>
    </>
  );
}
