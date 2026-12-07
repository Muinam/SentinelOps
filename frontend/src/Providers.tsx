// Providers.tsx
// Is file ka kaam: app ke saare providers ek jagah: error boundary, toast, settings, data cache aur auth.
// Router bahar se aata hai (app me BrowserRouter, tests me MemoryRouter).

import type { ReactNode } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { AuthProvider } from "./auth/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ToastProvider } from "./components/ui/Toast";
import { SettingsProvider } from "./settings/SettingsContext";

export function Providers({ children, queryClient }: { children: ReactNode; queryClient: QueryClient }) {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <SettingsProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>{children}</AuthProvider>
          </QueryClientProvider>
        </SettingsProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
