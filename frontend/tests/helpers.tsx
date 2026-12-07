// helpers.tsx
// Is file ka kaam: tests ke madadgar: fake backend (fetch), aur poori app ko asli providers ke sath render karna.

import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { App } from "../src/App";
import { Providers } from "../src/Providers";
import { createQueryClient } from "../src/queryClient";
import type { Preferences } from "../src/lib/storage";

export const API_BASE = "http://api.test"; // Tests me API ka address
export const API_KEY = "test-key";

// Ek fake request ki tafseel (jo handler ko milti hai)
export interface FakeCall {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
  headers: Record<string, string>;
}
export interface FakeResponse {
  status?: number;
  body?: unknown;
}
export type Handler = (call: FakeCall) => FakeResponse | undefined;

// Fake backend: global fetch ki jagah handler chalta hai; saari calls record hoti hain
export function mockApi(handler: Handler) {
  const calls: FakeCall[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), API_BASE); // Poora address
    const call: FakeCall = {
      method: init?.method ?? "GET",
      path: url.pathname,
      query: url.searchParams,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    calls.push(call);
    const result = handler(call) ?? { status: 404, body: { detail: `no mock for ${call.method} ${call.path}` } };
    return new Response(result.body === undefined ? null : JSON.stringify(result.body), {
      status: result.status ?? 200,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

interface RenderOptions {
  route?: string; // Kaunse page se shuru
  connected?: boolean; // Pehle se connected? (default haan)
  preferences?: Partial<Preferences>; // Pasand (default: auto-refresh band)
}

// Poori app ko asli providers ke sath render karta hai
export function renderApp({ route = "/", connected = true, preferences = {} }: RenderOptions = {}) {
  if (connected) {
    sessionStorage.setItem("sentinelops.connection", JSON.stringify({ baseUrl: API_BASE, apiKey: API_KEY, remember: false }));
  }
  localStorage.setItem("sentinelops.preferences", JSON.stringify({ refreshSeconds: 0, approverName: "", ...preferences }));
  const queryClient = createQueryClient();
  const ui = (
    <Providers queryClient={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </Providers>
  );
  return { queryClient, ...render(ui) };
}

// Ek component ko providers ke sath (router ke bina) render karna
export function renderWithProviders(element: ReactElement, { route = "/", connected = true, preferences = {} }: RenderOptions = {}) {
  if (connected) {
    sessionStorage.setItem("sentinelops.connection", JSON.stringify({ baseUrl: API_BASE, apiKey: API_KEY, remember: false }));
  }
  localStorage.setItem("sentinelops.preferences", JSON.stringify({ refreshSeconds: 0, approverName: "", ...preferences }));
  const queryClient = createQueryClient();
  return {
    queryClient,
    ...render(
      <Providers queryClient={queryClient}>
        <MemoryRouter initialEntries={[route]}>{element}</MemoryRouter>
      </Providers>,
    ),
  };
}
