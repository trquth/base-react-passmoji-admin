import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { ToastProvider, BusyProvider } from '@/components/feedback';
import { SessionProvider } from '@/features/auth/session';

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } }));
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>
        <BusyProvider>
          <SessionProvider>{children}</SessionProvider>
        </BusyProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
