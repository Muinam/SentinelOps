// StatusBreakdown.tsx
// Is file ka kaam: har status me kitne incidents hain, ginti aur chhote bar ke sath.

import { STATUS_ORDER, statusMeta } from "../../lib/status";
import { Badge } from "../ui/Badge";

export function StatusBreakdown({ byStatus, total }: { byStatus: Record<string, number>; total: number }) {
  // Pehle jaane-pehchane statuses (tarteeb se), phir baaki jo bhi aaye
  const known: string[] = [...STATUS_ORDER];
  const extra = Object.keys(byStatus).filter((status) => !known.includes(status));
  const rows = [...known, ...extra].filter((status) => (byStatus[status] ?? 0) > 0);

  if (rows.length === 0) return <p className="muted">No incidents yet.</p>;
  return (
    <ul className="breakdown">
      {rows.map((status) => {
        const count = byStatus[status] ?? 0; // Is status ki ginti
        const meta = statusMeta(status);
        return (
          <li key={status} className={`breakdown__row tone-${meta.tone}`}>
            <Badge tone={meta.tone} title={meta.description}>
              {meta.label}
            </Badge>
            <div className="breakdown__track" aria-hidden="true">
              <div className="breakdown__fill" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
            </div>
            <span className="breakdown__count">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}
