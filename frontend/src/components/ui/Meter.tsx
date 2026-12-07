// Meter.tsx
// Is file ka kaam: confidence (0 se 1) ka chhota bar. Rang value ke hisab se badalta hai.

import { formatPercent } from "../../lib/format";

export function Meter({ value, label }: { value: number | null | undefined; label: string }) {
  if (value === null || value === undefined) return <span className="muted">-</span>; // Value nahi
  const clamped = Math.min(1, Math.max(0, value)); // 0 se 1 ke andar
  const level = clamped < 0.5 ? "low" : clamped < 0.8 ? "mid" : "high"; // Rang ka darja
  return (
    <div className="meter-row">
      <div className={`meter meter--${level}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={1} aria-valuenow={clamped}>
        <div className="meter__bar" style={{ width: `${Math.round(clamped * 100)}%` }} />
      </div>
      <span className="meter__value">{formatPercent(clamped)}</span>
    </div>
  );
}
