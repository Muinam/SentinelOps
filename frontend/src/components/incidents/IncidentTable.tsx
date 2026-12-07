// IncidentTable.tsx
// Is file ka kaam: incidents ki table (ID, status, container, masla, severity, kab bana). Row par click se detail page khulta hai.

import { Link, useNavigate } from "react-router-dom";
import type { Incident } from "../../api/types";
import { formatDateTime, formatRelative, truncate } from "../../lib/format";
import { SeverityBadge, StatusBadge } from "../ui/Badge";

export function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const navigate = useNavigate(); // Row click par page badalne ke liye
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="sr-only">Incidents</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Status</th>
            <th scope="col">Container</th>
            <th scope="col">Problem</th>
            <th scope="col">Severity</th>
            <th scope="col">Created</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            // Mouse se poori row clickable; keyboard ke liye ID ka link hai
            <tr key={incident.id} className="table__row" onClick={() => navigate(`/incidents/${incident.id}`)}>
              <td>
                <Link to={`/incidents/${incident.id}`} className="table__id" onClick={(event) => event.stopPropagation()}>
                  #{incident.id}
                </Link>
              </td>
              <td>
                <StatusBadge status={incident.status} />
              </td>
              <td>
                <code>{incident.container_name ?? "-"}</code>
              </td>
              <td className="table__problem" title={incident.error_message}>
                {truncate(incident.error_message, 80)}
              </td>
              <td>
                <SeverityBadge severity={incident.severity} />
              </td>
              <td title={formatDateTime(incident.created_at)}>{formatRelative(incident.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
