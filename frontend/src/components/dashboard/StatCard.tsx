// StatCard.tsx
// Is file ka kaam: dashboard ka ek number wala dabba (label, bara number, chhoti wazahat, icon).

import type { ReactNode } from "react";
import type { Tone } from "../../lib/status";

interface StatCardProps {
  label: string; // Kya hai
  value: string; // Bara number
  hint?: string; // Chhoti wazahat
  icon: ReactNode; // Icon
  tone?: Tone; // Rang
}

export function StatCard({ label, value, hint, icon, tone = "neutral" }: StatCardProps) {
  return (
    <div className={`stat tone-${tone}`}>
      <span className="stat__icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <div className="stat__label">{label}</div>
        <div className="stat__value">{value}</div>
        {hint ? <div className="stat__hint">{hint}</div> : null}
      </div>
    </div>
  );
}
