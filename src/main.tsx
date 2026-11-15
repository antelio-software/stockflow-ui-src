import { SonnerToaster } from '@acme/design-system';
import React from 'react';
import ReactDOM from 'react-dom/client';

import './style.css';
import '@acme/design-system/dist/acme-design-system.css';
import './theme.css';
import './middlewares/i18n/i18n';
import './middlewares/yup/yupLocale';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { router } from './routeTree';
import { CACHE_TIMES } from './shared/constants/cache';
import { ErrorBoundary } from './shared/layout/components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: CACHE_TIMES.DEFAULT,
    },
  },
});

const rootElement = document.getElementById('stockflow-app-root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          {}
          <SonnerToaster position="bottom-center" />
        </QueryClientProvider>
      </ErrorBoundary>
    </React.StrictMode>,
  );
} else {
  console.error('Root element not found');
}
