// ApprovalsPage.tsx
// Is file ka kaam: un incidents ki queue jo aap ke faisle ka intezar kar rahe hain. Har card diagnosis, evidence aur
// proposed action dikhata hai; "Review and decide" detail page kholta hai jahan faisla hota hai.

import { CheckCircle2, RefreshCw } from "lucide-react";
import { explainError } from "../api/client";
import { useIncidents } from "../hooks/queries";
import { ApprovalCard } from "../components/incidents/ApprovalCard";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";

export function ApprovalsPage() {
  const query = useIncidents({ status: "awaiting_approval", limit: 50 }); // Sirf intezar karne wale
  const items = query.data ?? [];
  return (
    <>
      <PageHeader
        title="Approvals"
        subtitle="The agent is paused on these incidents until a person decides."
        actions={
          <Button size="sm" icon={<RefreshCw size={16} aria-hidden="true" />} loading={query.isFetching} onClick={() => void query.refetch()}>
            Refresh
          </Button>
        }
      />
      {query.isPending ? (
        <Card>
          <Skeleton lines={4} />
        </Card>
      ) : query.isError ? (
        <Card>
          <ErrorState message={explainError(query.error)} onRetry={() => void query.refetch()} />
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<CheckCircle2 size={28} />} title="Nothing is waiting for approval" text="When the agent proposes a restart, it appears here." />
        </Card>
      ) : (
        <div className="grid grid--cards">
          {items.map((incident) => (
            <ApprovalCard key={incident.id} incident={incident} />
          ))}
        </div>
      )}
    </>
  );
}
