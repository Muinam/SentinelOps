// App.tsx
// Is file ka kaam: pages ke raaste (routes). Connected hone par hi dashboard wagaira dikhte hain; warna Connect page.

import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { AppShell } from "./components/layout/AppShell";
import { ApprovalsPage } from "./pages/ApprovalsPage";
import { ConnectPage } from "./pages/ConnectPage";
import { DashboardPage } from "./pages/DashboardPage";
import { IncidentDetailPage } from "./pages/IncidentDetailPage";
import { IncidentsPage } from "./pages/IncidentsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SettingsPage } from "./pages/SettingsPage";

// Connected na ho to Connect page par bhej do
function RequireConnection({ children }: { children: ReactNode }) {
  const { client } = useAuth();
  return client ? <>{children}</> : <Navigate to="/connect" replace />;
}

// Connected ho to Connect page ki zaroorat nahi
function PublicOnly({ children }: { children: ReactNode }) {
  const { client } = useAuth();
  return client ? <Navigate to="/" replace /> : <>{children}</>;
}

export function App() {
  return (
    <Routes>
      <Route
        path="/connect"
        element={
          <PublicOnly>
            <ConnectPage />
          </PublicOnly>
        }
      />
      <Route
        element={
          <RequireConnection>
            <AppShell />
          </RequireConnection>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="incidents/:id" element={<IncidentDetailPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
