import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AppProviders } from './app/AppProviders';
import { createQueryClient } from './app/queryClient';
import { appRoutes } from './app/routes';

const queryClient = createQueryClient();
const router = createBrowserRouter(appRoutes);

export default function App() {
  return (
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
