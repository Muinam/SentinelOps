// queries.ts
// Is file ka kaam: backend se data lene/bhejne ke hooks (TanStack Query). Cache, polling, loading aur error
// ki states yahin se milti hain. Decision ya naya incident banne ke baad list aur detail apne aap refresh hote hain.

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApi } from "../auth/AuthContext";
import { useSettings } from "../settings/SettingsContext";
import { isActiveStatus } from "../lib/status";
import type { DecisionInput, ListParams, NewIncident } from "../api/types";

// Incidents ki list (filter/pages ke sath). Settings ke hisab se auto-refresh.
export function useIncidents(params: ListParams) {
  const api = useApi(); // Connected client
  const { refreshMs } = useSettings(); // Auto-refresh ka waqt
  return useQuery({
    queryKey: ["incidents", params], // Cache key (params badle to naya data)
    queryFn: () => api.listIncidents(params), // Data kaise laana hai
    refetchInterval: refreshMs, // Dobara kab
    placeholderData: keepPreviousData, // Naya page aane tak purana dikhao (jhapak nahi)
  });
}

// Ek incident aur timeline. Jab tak incident chal raha hai, har 3 second (ya settings se kam) dobara.
export function useIncident(id: number) {
  const api = useApi();
  const { refreshMs } = useSettings();
  return useQuery({
    queryKey: ["incident", id],
    queryFn: () => api.getIncident(id),
    enabled: Number.isFinite(id), // Galat ID par call nahi
    refetchInterval: (query) => {
      if (refreshMs === false) return false; // Auto-refresh band
      return isActiveStatus(query.state.data?.status) ? Math.min(refreshMs, 3000) : false; // Sirf active ke liye
    },
  });
}

// API aur database ki sehat (har 15 second)
export function useHealth() {
  const api = useApi();
  return useQuery({
    queryKey: ["health"],
    queryFn: () => api.health(),
    refetchInterval: 15000,
    retry: false, // Fail ho to fauran "unreachable" dikhao
  });
}

// Naya incident banana
export function useCreateIncident() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewIncident) => api.createIncident(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incidents"] }), // Lists taaza karo
  });
}

// Approve ya reject
export function useDecision() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approve, input }: { id: number; approve: boolean; input: DecisionInput }) =>
      approve ? api.approve(id, input) : api.reject(id, input),
    // Kamyab ho ya fail (jaise 409 - kisi aur ne pehle faisla kar diya), dono me taaza data lo
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["incidents"] });
      void queryClient.invalidateQueries({ queryKey: ["incident", variables.id] });
    },
  });
}
