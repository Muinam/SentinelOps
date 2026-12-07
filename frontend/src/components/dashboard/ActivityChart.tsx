// ActivityChart.tsx
// Is file ka kaam: pichle dinon ke incidents ka bar chart (har din ka bar resolved / needs review / baaki me bata hua).
// Koi chart library nahi: sirf CSS. Screen reader ke liye poora khulasa aria-label me hai.

import type { DayBucket } from "../../lib/stats";

export function ActivityChart({ buckets }: { buckets: DayBucket[] }) {
  const max = Math.max(1, ...buckets.map((bucket) => bucket.total)); // Sab se bara din (bars ka paimana)
  const total = buckets.reduce((sum, bucket) => sum + bucket.total, 0); // Kul incidents
  return (
    <div>
      <div className="chart" role="img" aria-label={`Incidents created per day over the last ${buckets.length} days: ${total} in total.`}>
        {buckets.map((bucket) => (
          <div
            key={bucket.key}
            className="chart__col"
            title={`${bucket.label}: ${bucket.total} incident(s) - ${bucket.resolved} resolved, ${bucket.needsReview} needs review, ${bucket.other} other`}
          >
            {/* Plot ka hissa: bar ki unchai isi ke hisaab se % me hoti hai (label alag neeche) */}
            <div className="chart__plot">
              <div className="chart__bar" style={{ height: `${(bucket.total / max) * 100}%` }}>
                {/* Bar ke teen hisse (neeche se: resolved, needs review, baaki) */}
                <span className="chart__seg chart__seg--resolved" style={{ flexGrow: bucket.resolved }} />
                <span className="chart__seg chart__seg--review" style={{ flexGrow: bucket.needsReview }} />
                <span className="chart__seg chart__seg--other" style={{ flexGrow: bucket.other }} />
              </div>
            </div>
            <span className="chart__label">{bucket.label}</span>
          </div>
        ))}
      </div>
      <ul className="legend">
        <li>
          <span className="legend__swatch chart__seg--resolved" />
          Resolved
        </li>
        <li>
          <span className="legend__swatch chart__seg--review" />
          Needs review
        </li>
        <li>
          <span className="legend__swatch chart__seg--other" />
          In progress
        </li>
      </ul>
    </div>
  );
}
