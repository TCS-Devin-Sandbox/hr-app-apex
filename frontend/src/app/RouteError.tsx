import { useRouteError } from 'react-router-dom';
import { isApiError } from '../api/client';
import { ErrorState } from '../components/ErrorState';
import { ForbiddenPage } from './ForbiddenPage';
import { NotFoundPage } from './NotFoundPage';

/** Error element of the routes: an error thrown while rendering or lazy-loading a page. */
export function RouteError() {
  const error = useRouteError();
  if (isApiError(error) && error.isNotFound) return <NotFoundPage message={error.message} />;
  if (isApiError(error) && error.isForbidden) return <ForbiddenPage />;
  return <ErrorState error={error} onRetry={() => window.location.reload()} />;
}
