// AppShell.tsx
// Is file ka kaam: app ka dhancha: sidebar (navigation), topbar (sehat, naya incident, theme, disconnect) aur
// beech me page ka content (<Outlet />). Approval ke intezar wale incidents ka badge yahin se aata hai.

import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Activity, LayoutDashboard, ListChecks, LogOut, Menu, Moon, Plus, Settings, ShieldCheck, Sun } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { useIncidents } from "../../hooks/queries";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useTheme } from "../../hooks/useTheme";
import { Button } from "../ui/Button";
import { NewIncidentDialog } from "../incidents/NewIncidentDialog";
import { ConnectionPill } from "./ConnectionPill";

// NavLink ki class: jo page khula hai wo highlight ho
const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? "nav__link nav__link--active" : "nav__link");

export function AppShell() {
  const { connection, disconnect } = useAuth(); // Connection aur disconnect
  const { theme, toggle } = useTheme(); // Theme
  const navigate = useNavigate(); // Page badalne ke liye
  const location = useLocation(); // Abhi ka page
  const [navOpen, setNavOpen] = useState(false); // Mobile par sidebar khula hai?
  const [creating, setCreating] = useState(false); // "New incident" dialog khula hai?

  // Approval ke intezar wale incidents (badge aur tab title ke liye)
  const awaiting = useIncidents({ status: "awaiting_approval", limit: 200 });
  const pending = awaiting.data?.length ?? 0;
  useDocumentTitle(pending);

  // Page badle to mobile sidebar band
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  return (
    <div className={`shell ${navOpen ? "shell--nav-open" : ""}`.trim()}>
      {/* Sidebar */}
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <span className="brand__logo" aria-hidden="true">
            <ShieldCheck size={20} />
          </span>
          <div>
            <div className="brand__name">SentinelOps</div>
            <div className="brand__tag">Incident console</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={linkClass}>
            <LayoutDashboard size={18} aria-hidden="true" />
            Dashboard
          </NavLink>
          <NavLink to="/incidents" className={linkClass}>
            <ListChecks size={18} aria-hidden="true" />
            Incidents
          </NavLink>
          <NavLink to="/approvals" className={linkClass}>
            <Activity size={18} aria-hidden="true" />
            Approvals
            {pending > 0 ? (
              <span className="nav__badge" aria-label={`${pending} waiting`}>
                {pending}
              </span>
            ) : null}
          </NavLink>
          <NavLink to="/settings" className={linkClass}>
            <Settings size={18} aria-hidden="true" />
            Settings
          </NavLink>
        </nav>
        <div className="sidebar__footer">
          <span className="muted">API</span>
          <code title={connection?.baseUrl || "this origin"}>{connection?.baseUrl || "this origin"}</code>
        </div>
      </aside>
      {/* Mobile par sidebar ke peeche ka andhera hissa (click se band) */}
      <div className="shell__scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />

      <div className="shell__main">
        {/* Topbar */}
        <header className="topbar">
          <button type="button" className="icon-btn topbar__menu" aria-label="Open navigation" onClick={() => setNavOpen(true)}>
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="topbar__spacer" />
          <ConnectionPill />
          <Button variant="primary" size="sm" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setCreating(true)}>
            New incident
          </Button>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={toggle}
          >
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="icon-btn" aria-label="Disconnect" title="Disconnect" onClick={disconnect}>
            <LogOut size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Page ka content */}
        <main className="content">
          <Outlet />
        </main>
      </div>

      {/* Naya incident dialog */}
      <NewIncidentDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(id) => {
          setCreating(false);
          navigate(`/incidents/${id}`); // Naye incident ke page par
        }}
      />
    </div>
  );
}
