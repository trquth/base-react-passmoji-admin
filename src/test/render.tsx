import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { BusyProvider, ToastProvider } from '@/components/feedback';
import { SessionProvider } from '@/features/auth/session';

export function renderApp(ui: ReactElement, route = '/') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <BusyProvider>
          <SessionProvider>
            <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
          </SessionProvider>
        </BusyProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}
