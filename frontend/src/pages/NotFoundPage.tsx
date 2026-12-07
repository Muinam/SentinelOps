// NotFoundPage.tsx
// Is file ka kaam: jab URL kisi page se match na kare.

import { Link } from "react-router-dom";
import { PageHeader } from "../components/layout/PageHeader";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/States";

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Card>
        <EmptyState
          title="This page does not exist"
          text="Check the address, or go back to the dashboard."
          action={
            <Link to="/" className="btn btn--primary btn--md">
              Go to dashboard
            </Link>
          }
        />
      </Card>
    </>
  );
}
