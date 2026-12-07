// types.ts
// Is file ka kaam: backend (FastAPI) ke JSON ka shape TypeScript types me likhna.
// Ye app/api/schemas.py se match karte hain. Naya/ghalat field naam yahan se compile time par pakda jata hai.

// Incident ka lifecycle status (backend ke models.py wale status)
export type IncidentStatus =
  | "open" // Purane (pehle ke) test records
  | "detected" // Queue me, worker ka intezar
  | "investigating" // Diagnosis ho raha hai
  | "awaiting_approval" // Insaan ke faisle ka intezar
  | "executing" // Restart chal raha hai
  | "verifying" // Restart ke baad health check
  | "resolved" // Container theek hua
  | "needs_review"; // Automatic raasta khatam, insaan dekhe

// Backend ke GET /incidents ka ek item (IncidentOut)
export interface Incident {
  id: number; // Incident ka ID
  status: string | null; // Lifecycle status (null sirf bahut purani rows me)
  container_name: string | null; // Kis container ka incident hai
  error_message: string; // Jo masla bataya gaya
  diagnosis: string | null; // Root cause
  severity: string | null; // Low / Medium / High / Critical
  confidence: number | null; // 0.0 se 1.0
  recommended_action: string | null; // restart_container / manual_intervention
  solution: string | null; // Solution ki wazahat
  evidence: string[]; // Logs se hu-ba-hu quotes
  retry_count: number | null; // Kitni dafa execution fail hua
  review_reason: string | null; // Insaan ke paas kyun gaya
  approval_decision: string | null; // approved / rejected / null
  approved_by: string | null; // Kis ne faisla kiya
  approval_note: string | null; // Faisle ka note
  created_at: string | null; // ISO waqt (string)
  updated_at: string | null;
  decided_at: string | null;
  resolved_at: string | null;
}

// Timeline ki ek entry
export interface IncidentEvent {
  status: string; // Naya status
  note: string | null; // Chhoti wazahat
  created_at: string | null; // Kab hua
}

// GET /incidents/{id}: incident + poora timeline
export interface IncidentDetail extends Incident {
  events: IncidentEvent[];
}

// POST /incidents/{id}/approve aur /reject ka jawab
export interface DecisionResult {
  message: string; // Backend ka message
  incident: Incident; // Update hua incident
}

// GET /health ka jawab
export interface HealthStatus {
  status: string; // "ok" ya "degraded"
  database: string; // "ok" ya "error"
  ok: boolean; // HTTP 200 tha?
}

// GET /incidents ke query parameters
export interface ListParams {
  status?: string; // Status filter
  container?: string; // Container ka poora naam
  limit?: number; // 1 se 200
  offset?: number; // Kitne chhodne hain
}

// POST /incidents ki body
export interface NewIncident {
  container_name: string;
  error_message: string;
}

// approve/reject ki body
export interface DecisionInput {
  by: string; // Kis ne kiya (1-100 characters)
  note?: string; // Optional (max 500)
}

// Container ka naam sirf Docker ke legal naam jaisa ho sakta hai (backend ka same pattern)
export const CONTAINER_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
// Backend ki limits (form validation inhi se hoti hai)
export const LIMITS = { containerName: 200, errorMin: 5, errorMax: 1000, by: 100, note: 500 } as const;
