// SettingsPage.tsx
// Is file ka kaam: connection ki tafseel (aur disconnect), theme, auto-refresh ka waqt aur approver ka default naam.

import { Moon, Sun } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../hooks/useTheme";
import { REFRESH_CHOICES } from "../lib/storage";
import { useSettings } from "../settings/SettingsContext";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { Field } from "../components/ui/Field";
import { LIMITS } from "../api/types";

export function SettingsPage() {
  const { connection, disconnect } = useAuth();
  const { theme, toggle } = useTheme();
  const { preferences, update } = useSettings();

  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are stored in this browser." />
      <div className="stack stack--narrow">
        <Card>
          <CardHeader title="Connection" />
          <dl className="facts">
            <div>
              <dt>API address</dt>
              <dd>
                <code>{connection?.baseUrl || "this origin"}</code>
              </dd>
            </div>
            <div>
              <dt>Key storage</dt>
              <dd>{connection?.remember ? "Saved on this device (local storage)." : "Kept for this browser tab only."}</dd>
            </div>
          </dl>
          <Button variant="danger" onClick={disconnect}>
            Disconnect and forget the key
          </Button>
        </Card>

        <Card>
          <CardHeader title="Preferences" />
          <div className="form">
            <Field label="Auto-refresh" htmlFor="pref-refresh" hint="How often lists refresh. Active incidents refresh at least every 3 seconds.">
              <select
                id="pref-refresh"
                className="input"
                value={preferences.refreshSeconds}
                onChange={(event) => update({ refreshSeconds: Number(event.target.value) })}
              >
                {REFRESH_CHOICES.map((seconds) => (
                  <option key={seconds} value={seconds}>
                    {seconds === 0 ? "Off" : `Every ${seconds} seconds`}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Default name for decisions" htmlFor="pref-name" hint="Pre-fills the name when you approve or reject.">
              <input
                id="pref-name"
                className="input"
                value={preferences.approverName}
                maxLength={LIMITS.by}
                onChange={(event) => update({ approverName: event.target.value })}
              />
            </Field>
            <div>
              <span className="field__label">Theme</span>
              <div>
                <Button icon={theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />} onClick={toggle}>
                  Switch to {theme === "dark" ? "light" : "dark"}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
