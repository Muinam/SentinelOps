// stats.ts
// Is file ka kaam: dashboard ke numbers nikalna. API me alag stats endpoint nahi hai, isliye ye
// numbers latest incidents ki list (max 200) se banate hain.

import type { Incident } from "../api/types";
import { parseDate } from "./format";
import { isActiveStatus } from "./status";

// Ek din ka hisaab (chart ka ek bar)
export interface DayBucket {
  key: string; // "2026-10-12" (local tareekh)
  label: string; // "12 Oct"
  resolved: number; // Us din bane aur resolve hue
  needsReview: number; // Us din bane aur insaan ko gaye
  other: number; // Baaki (abhi chal rahe)
  total: number; // Kul
}

// Dashboard ke numbers
export interface DashboardStats {
  total: number; // Kul incidents
  active: number; // Abhi chal rahe
  awaiting: number; // Approval ka intezar
  resolved: number;
  needsReview: number;
  resolutionRate: number | null; // resolved / (resolved + needs_review); koi khatam na ho to null
  meanResolveMs: number | null; // Resolve hone ka ausat waqt
  byStatus: Record<string, number>; // Har status ki ginti
  perDay: DayBucket[]; // Pichle din (purane se naye)
}

// Date ko local "YYYY-MM-DD" key me badalta hai
function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Mahina (2 digit)
  const day = String(date.getDate()).padStart(2, "0"); // Din (2 digit)
  return `${date.getFullYear()}-${month}-${day}`;
}

// Incidents ki list se dashboard ke numbers
export function computeStats(incidents: Incident[], now: Date = new Date(), days = 14): DashboardStats {
  const byStatus: Record<string, number> = {}; // Status -> ginti
  let resolved = 0; // Resolve hue
  let needsReview = 0; // Insaan ko gaye
  let active = 0; // Abhi chal rahe
  let resolveTotalMs = 0; // Resolve hone ka kul waqt
  let resolveCount = 0; // Kitno ka waqt nikala

  for (const incident of incidents) {
    const status = incident.status ?? "unknown"; // Status
    byStatus[status] = (byStatus[status] ?? 0) + 1; // Ginti badhao
    if (isActiveStatus(status)) active += 1; // Chal raha hai
    if (status === "resolved") {
      resolved += 1;
      const created = parseDate(incident.created_at); // Kab bana
      const done = parseDate(incident.resolved_at); // Kab resolve hua
      if (created && done && done.getTime() >= created.getTime()) {
        resolveTotalMs += done.getTime() - created.getTime(); // Waqt jodo
        resolveCount += 1;
      }
    }
    if (status === "needs_review") needsReview += 1;
  }

  // Pichle `days` din ke khali dabbe (aaj ke din tak)
  const buckets: DayBucket[] = [];
  const formatter = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }); // "12 Oct"
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset); // Us din ki shuruaat
    buckets.push({ key: dayKey(date), label: formatter.format(date), resolved: 0, needsReview: 0, other: 0, total: 0 });
  }
  const index = new Map(buckets.map((bucket) => [bucket.key, bucket])); // Key se dabba dhoondne ke liye
  for (const incident of incidents) {
    const created = parseDate(incident.created_at);
    if (!created) continue; // Waqt nahi to chart me nahi
    const bucket = index.get(dayKey(created)); // Us din ka dabba
    if (!bucket) continue; // Is muddat se bahar
    if (incident.status === "resolved") bucket.resolved += 1;
    else if (incident.status === "needs_review") bucket.needsReview += 1;
    else bucket.other += 1;
    bucket.total += 1;
  }

  const finished = resolved + needsReview; // Khatam hue incidents
  return {
    total: incidents.length,
    active,
    awaiting: byStatus["awaiting_approval"] ?? 0,
    resolved,
    needsReview,
    resolutionRate: finished > 0 ? resolved / finished : null, // Koi khatam nahi to null
    meanResolveMs: resolveCount > 0 ? resolveTotalMs / resolveCount : null,
    byStatus,
    perDay: buckets,
  };
}
