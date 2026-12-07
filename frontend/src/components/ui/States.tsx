// States.tsx
// Is file ka kaam: loading, khali aur error ki screens (Spinner, Skeleton, EmptyState, ErrorState).

import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";

// Ghoomta hua spinner
export function Spinner({ small = false, label = "Loading" }: { small?: boolean; label?: string }) {
  return <span className={`spinner ${small ? "spinner--sm" : ""}`.trim()} role="status" aria-label={label} />;
}

// Loading ke waqt text ki jagah dikhne wali dhundli patti
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <span key={index} className="skeleton__line" style={{ width: `${90 - index * 12}%` }} />
      ))}
    </div>
  );
}

// Jab dikhane ko kuch na ho
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="state">
      {icon ? <div className="state__icon">{icon}</div> : null}
      <h3 className="state__title">{title}</h3>
      {text ? <p className="state__text">{text}</p> : null}
      {action ? <div className="state__action">{action}</div> : null}
    </div>
  );
}

// Jab data na aa paye (retry ke button ke sath)
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <div className="state__icon">
        <AlertTriangle size={26} aria-hidden="true" />
      </div>
      <h3 className="state__title">Could not load data</h3>
      <p className="state__text">{message}</p>
      {onRetry ? (
        <div className="state__action">
          <Button onClick={onRetry}>Try again</Button>
        </div>
      ) : null}
    </div>
  );
}
