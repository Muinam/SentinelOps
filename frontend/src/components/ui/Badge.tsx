// Badge.tsx
// Is file ka kaam: rang wale chhote labels. StatusBadge incident ka status, SeverityBadge severity dikhata hai.

import type { ReactNode } from "react";
import { severityTone, statusMeta, type Tone } from "../../lib/status";

// Aam badge (rang ke sath)
export function Badge({ tone, children, title }: { tone: Tone; children: ReactNode; title?: string }) {
  return (
    <span className={`badge tone-${tone}`} title={title}>
      <span className="badge__dot" aria-hidden="true" />
      {children}
    </span>
  );
}

// Incident ka status (naam aur rang status.ts se)
export function StatusBadge({ status }: { status: string | null | undefined }) {
  const meta = statusMeta(status);
  return (
    <Badge tone={meta.tone} title={meta.description}>
      {meta.label}
    </Badge>
  );
}

// Severity (Low/Medium/High/Critical); na ho to "-"
export function SeverityBadge({ severity }: { severity: string | null | undefined }) {
  if (!severity) return <span className="muted">-</span>;
  return <Badge tone={severityTone(severity)}>{severity}</Badge>;
}
