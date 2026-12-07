// ConnectPage.tsx
// Is file ka kaam: pehli screen: API ka address aur key lena. Key ko pehle ASLI API se check karte hain
// (GET /incidents?limit=1) aur tabhi save karte hain. Galti ka saaf message dikhta hai (key galat, API par key set nahi,
// ya server tak pahunch hi nahi paye).

import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { createApiClient, explainError, normalizeBaseUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";

// Form ka default address: build me VITE_API_URL, dev me "/api" (Vite proxy), warna khali
export function defaultBaseUrl(): string {
  return import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "/api" : "");
}

export function ConnectPage() {
  const { connect } = useAuth();
  const navigate = useNavigate();
  const [baseUrl, setBaseUrl] = useState(defaultBaseUrl()); // API ka address
  const [apiKey, setApiKey] = useState(""); // Key
  const [remember, setRemember] = useState(false); // Is device par yaad rakho?
  const [showKey, setShowKey] = useState(false); // Key dikhao?
  const [busy, setBusy] = useState(false); // Check chal raha hai
  const [error, setError] = useState<string | null>(null); // Ghalti

  async function submit(event: FormEvent) {
    event.preventDefault(); // Page reload na ho
    const key = apiKey.trim();
    if (!key) {
      setError("Enter the API key.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      // Key ko asli API se check karo (sirf ek incident maango)
      await createApiClient({ baseUrl, apiKey: key }).listIncidents({ limit: 1 });
      connect({ baseUrl: normalizeBaseUrl(baseUrl), apiKey: key, remember }); // Kamyab: save
      navigate("/", { replace: true });
    } catch (caught) {
      setError(explainError(caught)); // Saaf message
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="connect">
      <div className="connect__card">
        <div className="brand brand--large">
          <span className="brand__logo" aria-hidden="true">
            <ShieldCheck size={24} />
          </span>
          <div>
            <div className="brand__name">SentinelOps</div>
            <div className="brand__tag">Incident console</div>
          </div>
        </div>
        <h1 className="connect__title">Connect to the API</h1>
        <p className="muted">Enter the address of your SentinelOps API and its key. The key is the API_KEY value from the backend .env file.</p>
        <form className="form" onSubmit={submit} noValidate>
          <Field label="API address" htmlFor="connect-url" hint="In development, /api is forwarded to the local backend.">
            <input
              id="connect-url"
              className="input input--mono"
              value={baseUrl}
              onChange={(event) => setBaseUrl(event.target.value)}
              placeholder="https://sentinelops.example.com"
              autoComplete="url"
              spellCheck={false}
            />
          </Field>
          <Field label="API key" htmlFor="connect-key">
            <div className="input-group">
              <input
                id="connect-key"
                className="input input--mono"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" className="icon-btn" aria-label={showKey ? "Hide key" : "Show key"} onClick={() => setShowKey((value) => !value)}>
                {showKey ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </Field>
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span>
              Remember on this device
              <small className="muted"> Stores the key in this browser. Leave it off on shared computers.</small>
            </span>
          </label>
          {error ? (
            <div className="callout callout--danger" role="alert">
              {error}
            </div>
          ) : null}
          <Button variant="primary" type="submit" loading={busy}>
            Connect
          </Button>
        </form>
      </div>
    </div>
  );
}
