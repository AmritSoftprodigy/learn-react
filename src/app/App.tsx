import { RouterProvider } from 'react-router-dom';
import { AppProviders } from './providers/AppProviders';
import { appRouter } from './router/routes';

export const App = () => (
  <AppProviders>
    <RouterProvider router={appRouter} />
  </AppProviders>
);
