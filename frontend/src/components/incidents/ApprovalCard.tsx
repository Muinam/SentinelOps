// ApprovalCard.tsx
// Is file ka kaam: Approvals page par ek ruke hue incident ka khulasa (masla, diagnosis, evidence, action, confidence).
// Faisla yahan nahi hota; "Review" detail page kholta hai, taake evidence dekh kar hi approve ho.

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Incident } from "../../api/types";
import { formatDateTime, formatRelative, truncate } from "../../lib/format";
import { actionLabel } from "../../lib/status";
import { SeverityBadge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Meter } from "../ui/Meter";
import { EvidenceList } from "./EvidenceList";

export function ApprovalCard({ incident }: { incident: Incident }) {
  return (
    <Card className="approval">
      <header className="approval__head">
        <div>
          <Link to={`/incidents/${incident.id}`} className="approval__title">
            Incident #{incident.id}
          </Link>
          <div className="muted">
            <code>{incident.container_name ?? "-"}</code> · <span title={formatDateTime(incident.created_at)}>{formatRelative(incident.created_at)}</span>
          </div>
        </div>
        <SeverityBadge severity={incident.severity} />
      </header>
      <p className="approval__problem">{truncate(incident.error_message, 160)}</p>
      <dl className="facts">
        <div>
          <dt>Diagnosis</dt>
          <dd>{incident.diagnosis ?? "-"}</dd>
        </div>
        <div>
          <dt>Proposed action</dt>
          <dd>{actionLabel(incident.recommended_action)}</dd>
        </div>
        <div>
          <dt>Confidence</dt>
          <dd>
            <Meter value={incident.confidence} label="Diagnosis confidence" />
          </dd>
        </div>
      </dl>
      <EvidenceList items={incident.evidence.slice(0, 2)} />
      <footer className="approval__foot">
        <Link to={`/incidents/${incident.id}`} className="btn btn--primary btn--md">
          Review and decide
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </footer>
    </Card>
  );
}
