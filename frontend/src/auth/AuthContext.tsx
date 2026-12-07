// AuthContext.tsx
// Is file ka kaam: "kis API se, kis key ke sath connected hain" sambhalna. Connect/disconnect yahin hota hai,
// aur agar API 401 de (key badal gayi) to app khud disconnect ho kar batati hai.

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query"; // Cache saaf karne ke liye
import { createApiClient, type ApiClient } from "../api/client";
import { clearConnection, loadConnection, saveConnection, type Connection } from "../lib/storage";
import { useToast } from "../components/ui/Toast";

interface AuthValue {
  connection: Connection | null; // Abhi ka connection (null = connected nahi)
  client: ApiClient | null; // Us connection ka API client
  connect: (connection: Connection) => void; // Connect karo (save bhi)
  disconnect: () => void; // Disconnect (key mita do)
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient(); // Cache
  const toast = useToast(); // Notifications
  const [connection, setConnection] = useState<Connection | null>(() => loadConnection()); // Saved connection (agar ho)
  const signedOut = useRef(false); // Kai requests ek sath 401 dein to sirf ek dafa disconnect

  // Disconnect: key mita do, cache saaf
  const disconnect = useCallback(() => {
    clearConnection();
    setConnection(null);
    queryClient.clear(); // Purana data na dikhe
  }, [queryClient]);

  // Connect: save karo aur cache saaf
  const connect = useCallback(
    (next: Connection) => {
      signedOut.current = false; // Naya connection, flag reset
      saveConnection(next);
      setConnection(next);
      queryClient.clear();
    },
    [queryClient],
  );

  // API client sirf tab badalta hai jab connection badle
  const client = useMemo(() => {
    if (!connection) return null;
    return createApiClient(
      { baseUrl: connection.baseUrl, apiKey: connection.apiKey },
      {
        onUnauthorized: () => {
          if (signedOut.current) return; // Pehle hi ho chuka
          signedOut.current = true;
          disconnect();
          toast.push({ tone: "danger", title: "Signed out", message: "The API rejected the key. Connect again with a valid key." });
        },
      },
    );
  }, [connection, disconnect, toast]);

  const value = useMemo(() => ({ connection, client, connect, disconnect }), [connection, client, connect, disconnect]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Poora auth haal
export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

// Sirf client (sirf connected hone par chalne wali screens me)
export function useApi(): ApiClient {
  const { client } = useAuth();
  if (!client) throw new Error("useApi needs an active connection");
  return client;
}
