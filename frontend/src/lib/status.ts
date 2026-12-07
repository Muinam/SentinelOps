// status.ts
// Is file ka kaam: har incident status aur severity ka naam, rang (tone) aur matlab ek hi jagah rakhna.

// Rang ke naam (CSS me .tone-* classes se jude hain)
export type Tone = "neutral" | "info" | "warning" | "violet" | "cyan" | "success" | "danger" | "orange";

// Ek status ki tafseel
export interface StatusMeta {
  label: string; // Dikhane wala naam
  tone: Tone; // Rang
  description: string; // Chhoti wazahat (tooltip)
  active: boolean; // Kya abhi kaam chal raha hai? (polling aur dedupe ke liye)
}

// Backend ke saare statuses
export const STATUS_META: Record<string, StatusMeta> = {
  open: { label: "Open (legacy)", tone: "neutral", description: "Older record created before the lifecycle existed.", active: false },
  detected: { label: "Detected", tone: "neutral", description: "Queued, waiting for the worker.", active: true },
  investigating: { label: "Investigating", tone: "info", description: "The agent is diagnosing the problem.", active: true },
  awaiting_approval: { label: "Awaiting approval", tone: "warning", description: "Paused until a person approves or rejects.", active: true },
  executing: { label: "Executing", tone: "violet", description: "The restart is running.", active: true },
  verifying: { label: "Verifying", tone: "cyan", description: "Checking that the container stays up.", active: true },
  resolved: { label: "Resolved", tone: "success", description: "The container recovered.", active: false },
  needs_review: { label: "Needs review", tone: "danger", description: "Automatic handling ended. A person should look.", active: false },
};

// Filter dropdown aur chart me status ka tarteeb
export const STATUS_ORDER = [
  "detected",
  "investigating",
  "awaiting_approval",
  "executing",
  "verifying",
  "resolved",
  "needs_review",
] as const;

// Status ki tafseel (anjaan status ke liye neutral)
export function statusMeta(status: string | null | undefined): StatusMeta {
  if (!status) return { label: "Unknown", tone: "neutral", description: "No status recorded.", active: false };
  return STATUS_META[status] ?? { label: status, tone: "neutral", description: "Unrecognised status.", active: false };
}

// Kya abhi kaam chal raha hai?
export function isActiveStatus(status: string | null | undefined): boolean {
  return statusMeta(status).active;
}

// Severity ka rang
export function severityTone(severity: string | null | undefined): Tone {
  switch (severity) {
    case "Low":
      return "success";
    case "Medium":
      return "warning";
    case "High":
      return "orange";
    case "Critical":
      return "danger";
    default:
      return "neutral";
  }
}

// Action ka insaani naam
export function actionLabel(action: string | null | undefined): string {
  if (action === "restart_container") return "Restart container";
  if (action === "manual_intervention") return "Manual intervention";
  return action || "-";
}
