// ConnectionPill.tsx
// Is file ka kaam: topbar me API aur database ki sehat dikhana (har 15 second check hoti hai).

import { useHealth } from "../../hooks/queries";
import { Badge } from "../ui/Badge";

export function ConnectionPill() {
  const health = useHealth(); // /health ka nateeja
  if (health.isPending) return <Badge tone="neutral">Checking…</Badge>; // Pehli dafa
  if (health.isError) return <Badge tone="danger" title="The API did not answer.">API unreachable</Badge>; // Server tak nahi pahunche
  if (!health.data.ok) return <Badge tone="warning" title="The API is up but cannot reach its database.">Database unavailable</Badge>;
  return <Badge tone="success" title="API and database are healthy.">Connected</Badge>;
}
