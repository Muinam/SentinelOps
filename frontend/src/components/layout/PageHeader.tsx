// PageHeader.tsx
// Is file ka kaam: har page ka upar ka hissa: (optional) wapas ka link, title, subtitle aur action buttons.

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface PageHeaderProps {
  title: ReactNode; // Title
  subtitle?: ReactNode; // Subtitle
  actions?: ReactNode; // Daayen taraf ke buttons
  back?: { to: string; label: string }; // Wapas ka link
}

export function PageHeader({ title, subtitle, actions, back }: PageHeaderProps) {
  return (
    <div className="page-header">
      {back ? (
        <Link to={back.to} className="page-header__back">
          <ArrowLeft size={16} aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <div className="page-header__row">
        <div>
          <h1 className="page-header__title">{title}</h1>
          {subtitle ? <p className="page-header__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="page-header__actions">{actions}</div> : null}
      </div>
    </div>
  );
}
