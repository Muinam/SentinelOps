// DashboardPage.tsx
// Is file ka kaam: overview: abhi kitne incidents chal rahe hain, kitne approval ka intezar kar rahe hain, kitne resolve hue,
// aur kitna waqt lagta hai. Numbers latest 200 incidents se bante hain (API me alag stats endpoint nahi).

import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Activity, CheckCircle2, RefreshCw, ShieldAlert, Timer } from "lucide-react";
import { useIncidents } from "../hooks/queries";
import { explainError } from "../api/client";
import { formatDuration, formatPercent, formatRelative, truncate } from "../lib/format";
import { computeStats } from "../lib/stats";
import { ActivityChart } from "../components/dashboard/ActivityChart";
import { StatCard } from "../components/dashboard/StatCard";
import { StatusBreakdown } from "../components/dashboard/StatusBreakdown";
import { IncidentTable } from "../components/incidents/IncidentTable";
import { PageHeader } from "../components/layout/PageHeader";
import { SeverityBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";

export function DashboardPage() {
  const query = useIncidents({ limit: 200 }); // Latest 200 (API ki hadd)
  const incidents = query.data;
  const stats = useMemo(() => computeStats(incidents ?? []), [incidents]); // Numbers
  const waiting = useMemo(() => (incidents ?? []).filter((item) => item.status === "awaiting_approval"), [incidents]); // Approval ka intezar

  const refresh = (
    <Button size="sm" icon={<RefreshCw size={16} aria-hidden="true" />} loading={query.isFetching} onClick={() => void query.refetch()}>
      Refresh
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={
          query.dataUpdatedAt ? `Updated ${new Date(query.dataUpdatedAt).toLocaleTimeString()} · based on the ${stats.total} most recent incidents` : "Live overview of container incidents"
        }
        actions={refresh}
      />

      {query.isPending ? (
        <Card>
          <Skeleton lines={4} />
        </Card>
      ) : query.isError ? (
        <Card>
          <ErrorState message={explainError(query.error)} onRetry={() => void query.refetch()} />
        </Card>
      ) : (
        <>
          {/* Upar ke 4 numbers */}
          <div className="grid grid--stats">
            <StatCard label="Active incidents" value={String(stats.active)} hint="Detected through verifying" icon={<Activity size={20} />} tone="info" />
            <StatCard
              label="Awaiting approval"
              value={String(stats.awaiting)}
              hint={stats.awaiting > 0 ? "The agent is paused for you" : "Nothing is waiting"}
              icon={<ShieldAlert size={20} />}
              tone={stats.awaiting > 0 ? "warning" : "neutral"}
            />
            <StatCard
              label="Resolution rate"
              value={formatPercent(stats.resolutionRate)}
              hint={`${stats.resolved} resolved, ${stats.needsReview} need review`}
              icon={<CheckCircle2 size={20} />}
              tone="success"
            />
            <StatCard
              label="Mean time to resolve"
              value={stats.meanResolveMs === null ? "-" : formatDuration(stats.meanResolveMs)}
              hint="From detection to resolved"
              icon={<Timer size={20} />}
              tone="violet"
            />
          </div>

          {/* Chart aur status ka hisaab */}
          <div className="grid grid--two">
            <Card>
              <CardHeader title="Incidents per day" subtitle="Last 14 days" />
              <ActivityChart buckets={stats.perDay} />
            </Card>
            <Card>
              <CardHeader title="By status" />
              <StatusBreakdown byStatus={stats.byStatus} total={stats.total} />
            </Card>
          </div>

          {/* Jo aap ka intezar kar rahe hain */}
          <Card>
            <CardHeader
              title="Needs your attention"
              subtitle="Incidents paused for approval"
              actions={
                waiting.length > 0 ? (
                  <Link to="/approvals" className="link">
                    Open approvals
                  </Link>
                ) : undefined
              }
            />
            {waiting.length === 0 ? (
              <EmptyState icon={<CheckCircle2 size={28} />} title="Nothing is waiting for approval" text="New requests appear here as soon as the agent pauses." />
            ) : (
              <ul className="list">
                {waiting.slice(0, 5).map((item) => (
                  <li key={item.id} className="list__row">
                    <Link to={`/incidents/${item.id}`} className="list__main">
                      <strong>#{item.id}</strong> <code>{item.container_name ?? "-"}</code>
                      <span className="muted"> {truncate(item.diagnosis ?? item.error_message, 90)}</span>
                    </Link>
                    <SeverityBadge severity={item.severity} />
                    <span className="muted">{formatRelative(item.updated_at ?? item.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Haal ke incidents */}
          <Card>
            <CardHeader
              title="Recent incidents"
              actions={
                <Link to="/incidents" className="link">
                  View all
                </Link>
              }
            />
            {incidents && incidents.length > 0 ? (
              <IncidentTable incidents={incidents.slice(0, 8)} />
            ) : (
              <EmptyState title="No incidents yet" text="When the worker detects a failing container, it shows up here." />
            )}
          </Card>
        </>
      )}
    </>
  );
}
