// client.ts
// Is file ka kaam: backend API se baat karne ki EK hi jagah. API key header lagana, timeout,
// aur errors ko saaf ApiError me badalna taake baaki app ko HTTP ki tafseel na dekhni pade.

import type {
  DecisionInput,
  DecisionResult,
  HealthStatus,
  Incident,
  IncidentDetail,
  ListParams,
  NewIncident,
} from "./types";

// Har API error isi class me aata hai
export class ApiError extends Error {
  readonly status: number; // HTTP status (0 = network ya timeout, server tak pahunche hi nahi)
  readonly detail: string; // Insaan ke parhne layak wajah

  constructor(status: number, detail: string) {
    super(detail); // Error ka message
    this.name = "ApiError"; // Naam (debugging ke liye)
    this.status = status; // Status save
    this.detail = detail; // Detail save
  }

  // True agar server se baat hi nahi hui
  get isNetwork(): boolean {
    return this.status === 0;
  }
}

// Connection ki zaroori cheezein
export interface ApiConfig {
  baseUrl: string; // API ka address ("" ya "/api" bhi ho sakta hai)
  apiKey: string; // X-API-Key ki value
}

// Optional settings (zyada tar tests ke liye)
export interface ApiOptions {
  fetchImpl?: typeof fetch; // Asli fetch ki jagah koi aur (tests)
  timeoutMs?: number; // Kitni der intezar (default 15 second)
  onUnauthorized?: () => void; // 401 aaye to ye chalao (app disconnect kar deti hai)
}

// Address ke aakhir ke "/" hata do ("http://x:8000/" -> "http://x:8000")
export function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

// FastAPI ka "detail" kabhi text hota hai, kabhi validation errors ki list; dono ko ek text me badlo
export function describeDetail(detail: unknown): string {
  if (typeof detail === "string") return detail; // Seedha text
  if (Array.isArray(detail)) {
    // Validation errors ki list: har ek se "field: wajah" banao
    return detail
      .map((item) => {
        if (item && typeof item === "object") {
          const entry = item as { loc?: unknown; msg?: unknown }; // Ek error
          const where = Array.isArray(entry.loc) ? entry.loc.filter((part) => part !== "body").join(".") : ""; // Kaunsa field
          const message = typeof entry.msg === "string" ? entry.msg : "invalid value"; // Kya galat hai
          return where ? `${where}: ${message}` : message;
        }
        return String(item); // Koi aur shakal
      })
      .join("; ");
  }
  return ""; // Kuch nahi mila
}

// Query string banata hai; khali/undefined values chhod deta hai ({a: 1, b: ""} -> "?a=1")
export function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams(); // Browser ka built-in helper
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue; // Khali chhod do
    search.set(key, String(value)); // Value jodo (encoding khud hoti hai)
  }
  const text = search.toString(); // "a=1&b=2"
  return text ? `?${text}` : ""; // Kuch na ho to khali string
}

// Error ko user ko dikhane layak text me badalta hai (UI me har jagah yehi use hota hai)
export function explainError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "The API key was rejected. Check the key and connect again.";
    if (error.status === 503 && /API_KEY/i.test(error.detail)) return "The API has no API_KEY configured. Set API_KEY in the backend .env and restart it.";
    return error.detail; // Baaki sab ki apni wajah hai
  }
  if (error instanceof Error) return error.message; // Koi aur error
  return "Something went wrong."; // Anjaan cheez
}

// API client banata hai
export function createApiClient(config: ApiConfig, options: ApiOptions = {}) {
  const baseUrl = normalizeBaseUrl(config.baseUrl); // Saaf address
  const timeoutMs = options.timeoutMs ?? 15000; // Default 15 second
  // Fetch ko har call par dhoondo, taake tests baad me global fetch badal sakein
  const doFetch: typeof fetch = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));

  // Ek request bhejta hai. Return: {status, data}. Sirf network/timeout par error uthata hai.
  async function send(method: string, path: string, body?: unknown): Promise<{ status: number; data: unknown }> {
    const controller = new AbortController(); // Timeout ke liye
    const timer = setTimeout(() => controller.abort(), timeoutMs); // Waqt khatam to rok do
    let response: Response; // Server ka jawab
    try {
      response = await doFetch(`${baseUrl}${path}`, {
        method, // GET ya POST
        headers: {
          "X-API-Key": config.apiKey, // Authentication
          ...(body === undefined ? {} : { "Content-Type": "application/json" }), // Body ho to type batao
        },
        body: body === undefined ? undefined : JSON.stringify(body), // Body JSON text me
        signal: controller.signal, // Timeout ka signal
      });
    } catch {
      // Server tak pahunch hi nahi paye
      if (controller.signal.aborted) throw new ApiError(0, "The request timed out. The API did not answer in time.");
      const target = baseUrl || (typeof window !== "undefined" ? window.location.origin : "the API");
      throw new ApiError(
        0,
        `Cannot reach the API at ${target}. Check that it is running and that the address is correct. ` +
          "If it is on another origin, the API must list this site's origin in API_CORS_ORIGINS.",
      );
    } finally {
      clearTimeout(timer); // Timer saaf
    }

    const text = await response.text(); // Jawab ka text (khali bhi ho sakta hai)
    let data: unknown = null; // Parse hua data
    if (text) {
      try {
        data = JSON.parse(text); // JSON ho to parse
      } catch {
        data = text; // Nahi to text hi
      }
    }
    if (response.status === 401) options.onUnauthorized?.(); // Key reject hui: app ko batao
    return { status: response.status, data };
  }

  // 2xx par data wapas, warna ApiError
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const { status, data } = await send(method, path, body);
    if (status >= 200 && status < 300) return data as T; // Kamyab
    const fromBody = describeDetail((data as { detail?: unknown } | null)?.detail); // FastAPI ka detail
    const detail = fromBody || (typeof data === "string" ? data : "") || `Request failed with status ${status}`;
    throw new ApiError(status, detail);
  }

  return {
    // /health: DB down par 503 ke sath JSON aata hai, wo error nahi data hai
    async health(): Promise<HealthStatus> {
      const { status, data } = await send("GET", "/health");
      const body = (data && typeof data === "object" ? data : {}) as { status?: string; database?: string };
      return { status: body.status ?? "unknown", database: body.database ?? "unknown", ok: status === 200 };
    },
    // Incidents ki list
    listIncidents(params: ListParams = {}): Promise<Incident[]> {
      return request<Incident[]>("GET", `/incidents${buildQuery({ ...params })}`);
    },
    // Ek incident aur timeline
    getIncident(id: number): Promise<IncidentDetail> {
      return request<IncidentDetail>("GET", `/incidents/${id}`);
    },
    // Naya incident (worker ke liye queue)
    createIncident(input: NewIncident): Promise<Incident> {
      return request<Incident>("POST", "/incidents", input);
    },
    // Approval: haan
    approve(id: number, input: DecisionInput): Promise<DecisionResult> {
      return request<DecisionResult>("POST", `/incidents/${id}/approve`, input);
    },
    // Approval: na
    reject(id: number, input: DecisionInput): Promise<DecisionResult> {
      return request<DecisionResult>("POST", `/incidents/${id}/reject`, input);
    },
  };
}

// Client ka type (baaki files me use hota hai)
export type ApiClient = ReturnType<typeof createApiClient>;
