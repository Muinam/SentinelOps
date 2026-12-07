// queryClient.ts
// Is file ka kaam: data cache (TanStack Query) ki settings. Alag file taake tests apna client bana sakein.

import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api/client";

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 2000, // 2 second tak data "taaza" maano
        refetchOnWindowFocus: true, // Tab par wapas aane par taaza data
        // Sirf server ke (5xx) errors par dobara koshish; 4xx aur network error par fauran dikhao
        retry: (failureCount, error) => error instanceof ApiError && error.status >= 500 && failureCount < 2,
      },
    },
  });
}
