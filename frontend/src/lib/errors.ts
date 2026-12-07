// errors.ts
// Is file ka kaam: API ke errors ko saaf ENGLISH message me badalna. Backend ke kuch messages Roman Urdu me hain,
// isliye hum status code (403/404/409) dekh kar message banate hain, backend ka text parse nahi karte
// (sirf incident ka "#id" nikalte hain taake "Open incident #7" ka link ban sake).

import { ApiError, explainError } from "../api/client";

// Naya incident banane ke errors
export function explainCreateError(error: unknown): { message: string; existingId?: number } {
  if (error instanceof ApiError) {
    if (error.status === 409) {
      const match = /#(\d+)/.exec(error.detail); // Pehle se chal rahe incident ka ID
      return { message: "An incident for this container is already in progress.", existingId: match ? Number(match[1]) : undefined };
    }
    if (error.status === 403) {
      return {
        message: /protected/i.test(error.detail)
          ? "This container is protected (database or cache) and cannot be managed by the agent."
          : "This container is not in the agent's allowlist (POLICY_ALLOWED_CONTAINERS).",
      };
    }
    if (error.status === 422) return { message: error.detail }; // Validation ke messages English me aate hain
  }
  return { message: explainError(error) };
}

// Approve/reject ke errors
export function explainDecisionError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) return "This incident no longer exists.";
    if (error.status === 409) {
      return "This incident is no longer waiting for approval, or a decision was already recorded. The page has been refreshed.";
    }
  }
  return explainError(error);
}
