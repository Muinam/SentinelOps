// IncidentDetailPage.tsx
// Is file ka kaam: ek incident ka poora haal: masla, diagnosis (confidence aur evidence ke sath), proposed fix, details,
// timeline, aur agar approval ka intezar ho to faisla karne ka panel. Jab tak incident chal raha hai page khud refresh hota hai.

import { useParams } from "react-router-dom";
import { CheckCircle2, Info, RefreshCw, ShieldAlert } from "lucide-react";
import { ApiError, explainError } from "../api/client";
import { useIncident } from "../hooks/queries";
import { formatDateTime, formatDuration, formatRelative, parseDate } from "../lib/format";
import { actionLabel, isActiveStatus } from "../lib/status";
import { useSettings } from "../settings/SettingsContext";
import { DecisionPanel } from "../components/incidents/DecisionPanel";
import { EvidenceList } from "../components/incidents/EvidenceList";
import { Timeline } from "../components/incidents/Timeline";
import { PageHeader } from "../components/layout/PageHeader";
import { SeverityBadge, StatusBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { Meter } from "../components/ui/Meter";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";

export function IncidentDetailPage() {
  const params = useParams();
  const id = Number(params.id); // URL se ID
  const valid = Number.isInteger(id) && id > 0; // Sahi number hai?
  const query = useIncident(valid ? id : Number.NaN); // Galat ID par request nahi jati
  const { refreshMs } = useSettings();

  // Galat ya anjaan ID
  if (!valid || (query.error instanceof ApiError && query.error.status === 404)) {
    return (
      <>
        <PageHeader title="Incident" back={{ to: "/incidents", label: "All incidents" }} />
        <Card>
          <EmptyState title="Incident not found" text={valid ? `There is no incident #${id}.` : "That is not a valid incident ID."} />
        </Card>
      </>
    );
  }

  const incident = query.data;
  const live = Boolean(incident && isActiveStatus(incident.status) && refreshMs !== false); // Abhi chal raha hai aur auto-refresh on hai

  // Resolve hone me kitna waqt laga
  const created = parseDate(incident?.created_at);
  const resolved = parseDate(incident?.resolved_at);
  const took = created && resolved ? formatDuration(resolved.getTime() - created.getTime()) : null;

  return (
    <>
      <PageHeader
        back={{ to: "/incidents", label: "All incidents" }}
        title={
          <>
            Incident #{valid ? id : "?"} {incident ? <StatusBadge status={incident.status} /> : null}
          </>
        }
        subtitle={incident ? <><code>{incident.container_name ?? "-"}</code> · created {formatRelative(incident.created_at)}</> : undefined}
        actions={
          <>
            {live ? (
              <span className="live" title="This page refreshes automatically while the incident is active.">
                <span className="live__dot" aria-hidden="true" />
                Live
              </span>
            ) : null}
            <Button size="sm" icon={<RefreshCw size={16} aria-hidden="true" />} loading={query.isFetching} onClick={() => void query.refetch()}>
              Refresh
            </Button>
          </>
        }
      />

      {query.isPending ? (
        <Card>
          <Skeleton lines={5} />
        </Card>
      ) : query.isError || !incident ? (
        <Card>
          <ErrorState message={explainError(query.error)} onRetry={() => void query.refetch()} />
        </Card>
      ) : (
        <>
          {/* Status ke hisab se upar ka message */}
          {incident.status === "needs_review" ? (
            <div className="callout callout--warning">
              <ShieldAlert size={18} aria-hidden="true" />
              <span>
                <strong>Needs review.</strong> {incident.review_reason ?? "Automatic handling ended without a resolution."}
              </span>
            </div>
          ) : null}
          {incident.status === "resolved" ? (
            <div className="callout callout--success">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>
                <strong>Resolved</strong>
                {took ? ` in ${took}` : ""}. The container was restarted and stayed up.
              </span>
            </div>
          ) : null}
          {incident.status === "awaiting_approval" && incident.approval_decision ? (
            <div className="callout callout--info">
              <Info size={18} aria-hidden="true" />
              <span>
                Decision recorded: <strong>{incident.approval_decision}</strong> by <strong>{incident.approved_by ?? "unknown"}</strong>. The worker resumes
                this incident on its next round.
              </span>
            </div>
          ) : null}

          {/* Approval ka intezar: faisla karne ka panel */}
          {incident.status === "awaiting_approval" && !incident.approval_decision ? <DecisionPanel incident={incident} /> : null}

          <div className="grid grid--detail">
            <div className="stack">
              <Card>
                <CardHeader title="Problem" />
                <p className="prose">{incident.error_message}</p>
              </Card>

              <Card>
                <CardHeader title="Diagnosis" />
                {incident.diagnosis ? (
                  <>
                    <p className="prose">{incident.diagnosis}</p>
                    <dl className="facts facts--inline">
                      <div>
                        <dt>Severity</dt>
                        <dd>
                          <SeverityBadge severity={incident.severity} />
                        </dd>
                      </div>
                      <div>
                        <dt>Confidence</dt>
                        <dd>
                          <Meter value={incident.confidence} label="Diagnosis confidence" />
                        </dd>
                      </div>
                    </dl>
                    <h3 className="subhead">Evidence</h3>
                    <EvidenceList items={incident.evidence} />
                  </>
                ) : (
                  <p className="muted">No diagnosis yet. It appears here once the agent finishes investigating.</p>
                )}
              </Card>

              <Card>
                <CardHeader title="Proposed fix" />
                {incident.recommended_action ? (
                  <>
                    <p>
                      <strong>{actionLabel(incident.recommended_action)}</strong>
                    </p>
                    <p className="prose">{incident.solution ?? "-"}</p>
                  </>
                ) : (
                  <p className="muted">No fix has been proposed yet.</p>
                )}
              </Card>
            </div>

            <div className="stack">
              <Card>
                <CardHeader title="Details" />
                <dl className="facts">
                  <div>
                    <dt>Container</dt>
                    <dd>
                      <code>{incident.container_name ?? "-"}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>Retries</dt>
                    <dd>{incident.retry_count ?? 0}</dd>
                  </div>
                  <div>
                    <dt>Created</dt>
                    <dd>{formatDateTime(incident.created_at)}</dd>
                  </div>
                  <div>
                    <dt>Last update</dt>
                    <dd>{formatDateTime(incident.updated_at)}</dd>
                  </div>
                  {incident.resolved_at ? (
                    <div>
                      <dt>Resolved</dt>
                      <dd>{formatDateTime(incident.resolved_at)}</dd>
                    </div>
                  ) : null}
                  {incident.approval_decision ? (
                    <div>
                      <dt>Decision</dt>
                      <dd>
                        {incident.approval_decision} by {incident.approved_by ?? "unknown"}
                        {incident.decided_at ? ` · ${formatDateTime(incident.decided_at)}` : ""}
                        {incident.approval_note ? <span className="muted block">“{incident.approval_note}”</span> : null}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </Card>
              <Card>
                <CardHeader title="Timeline" />
                <Timeline events={incident.events} />
              </Card>
            </div>
          </div>
        </>
      )}
    </>
  );
}
