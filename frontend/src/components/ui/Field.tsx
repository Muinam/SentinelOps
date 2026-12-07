// Field.tsx
// Is file ka kaam: form ka ek hissa: label + input + madad ka text ya error. Screen reader ke liye error input se jura rehta hai.

import type { ReactNode } from "react";

interface FieldProps {
  label: string; // Label
  htmlFor: string; // Jis input ka label hai uska id
  hint?: string; // Madad ka text
  error?: string | null; // Error (ho to hint ki jagah dikhta hai)
  children: ReactNode; // Input/textarea/select
}

export function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="field__error" id={`${htmlFor}-error`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
