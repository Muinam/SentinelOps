// Timeline.tsx
// Is file ka kaam: incident ka timeline: har status badlav ka waqt, wajah (note) aur pichle event se kitni der baad hua.

import type { IncidentEvent } from "../../api/types";
import { formatClock, formatDateTime, formatDuration, parseDate } from "../../lib/format";
import { statusMeta } from "../../lib/status";

export function Timeline({ events }: { events: IncidentEvent[] }) {
  if (events.length === 0) return <p className="muted">No events recorded yet.</p>;
  return (
    <ol className="timeline">
      {events.map((event, index) => {
        const meta = statusMeta(event.status); // Naam aur rang
        const current = parseDate(event.created_at); // Is event ka waqt
        const previous = index > 0 ? parseDate(events[index - 1].created_at) : null; // Pichle ka waqt
        const gap = current && previous ? current.getTime() - previous.getTime() : null; // Beech ka farq
        return (
          // Ek status kai dafa aa sakta hai (retry), isliye key me index bhi
          <li key={`${event.status}-${index}`} className={`timeline__item tone-${meta.tone}`}>
            <span className="timeline__dot" aria-hidden="true" />
            <div className="timeline__body">
              <div className="timeline__head">
                <strong>{meta.label}</strong>
                <time dateTime={current?.toISOString()} title={formatDateTime(event.created_at)}>
                  {formatClock(event.created_at)}
                </time>
                {gap !== null && gap >= 1000 ? <span className="timeline__gap">+{formatDuration(gap)}</span> : null}
              </div>
              {event.note ? <p className="timeline__note">{event.note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
