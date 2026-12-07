// Button.tsx
// Is file ka kaam: app ka ek jaisa button (primary / secondary / danger / ghost), loading state ke sath.

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./States";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost"; // Shakal
  size?: "sm" | "md"; // Size
  loading?: boolean; // True ho to spinner aur click band
  icon?: ReactNode; // Text se pehle icon
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  icon,
  children,
  disabled,
  className,
  type = "button", // Form me galti se submit na ho
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} btn--${size} ${className ?? ""}`.trim()}
      disabled={disabled || loading} // Loading me click nahi
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner small /> : icon}
      {children}
    </button>
  );
}
