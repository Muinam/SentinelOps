// fixtures.ts
// Is file ka kaam: tests ke liye tayyar incidents (backend ke JSON jaise).

import type { Incident, IncidentDetail, IncidentEvent } from "../src/api/types";

// N minute pehle ka ISO waqt (timezone ke sath, jaise Postgres deta hai)
export function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

// Ek incident, jis ke fields badle ja sakte hain
export function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: 1,
    status: "detected",
    container_name: "test-nginx",
    error_message: "test-nginx exited with exit code 137",
    diagnosis: null,
    severity: null,
    confidence: null,
    recommended_action: null,
    solution: null,
    evidence: [],
    retry_count: 0,
    review_reason: null,
    approval_decision: null,
    approved_by: null,
    approval_note: null,
    created_at: minutesAgo(5),
    updated_at: minutesAgo(1),
    decided_at: null,
    resolved_at: null,
    ...overrides,
  };
}

// Wo incident jo approval ka intezar kar raha hai (diagnosis ke sath)
export function makeAwaiting(overrides: Partial<Incident> = {}): Incident {
  return makeIncident({
    id: 7,
    status: "awaiting_approval",
    diagnosis: "The worker process was killed because it ran out of memory",
    severity: "High",
    confidence: 0.82,
    recommended_action: "restart_container",
    solution: "A restart clears the killed worker process",
    evidence: ["Out of memory: Killed process 4242 (java)", "worker exited unexpectedly with code 137"],
    ...overrides,
  });
}

// Detail (incident + timeline)
export function makeDetail(overrides: Partial<IncidentDetail> = {}): IncidentDetail {
  const events: IncidentEvent[] = [
    { status: "detected", note: "container exited", created_at: minutesAgo(5) },
    { status: "investigating", note: null, created_at: minutesAgo(4.5) },
    { status: "awaiting_approval", note: null, created_at: minutesAgo(4) },
  ];
  return { ...makeAwaiting(), events, ...overrides };
}
