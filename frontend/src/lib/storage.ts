// storage.ts
// Is file ka kaam: browser me connection (API address + key) aur pasand (preferences) save/load karna.
// Key ke liye default sessionStorage hai (tab band to gayab). "Remember" chunne par localStorage.
// Storage band ho (private mode) to bhi app crash nahi karta.

// Connection ki tafseel
export interface Connection {
  baseUrl: string; // API ka address
  apiKey: string; // X-API-Key
  remember: boolean; // Is device par yaad rakho?
}

// Insaan ki pasand
export interface Preferences {
  refreshSeconds: number; // Auto-refresh (0 = band)
  approverName: string; // approve/reject par default naam
}

export const DEFAULT_PREFERENCES: Preferences = { refreshSeconds: 10, approverName: "" };
export const REFRESH_CHOICES = [0, 5, 10, 30] as const; // Settings me options

const CONNECTION_KEY = "sentinelops.connection";
const PREFERENCES_KEY = "sentinelops.preferences";
export const THEME_KEY = "sentinelops.theme";

// Storage tak safely pahunchta hai (kuch browsers me error uthta hai)
function safe<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

// Saved connection padho (pehle session, phir local)
export function loadConnection(): Connection | null {
  return safe(() => {
    const raw = sessionStorage.getItem(CONNECTION_KEY) ?? localStorage.getItem(CONNECTION_KEY); // Kahin bhi
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Connection>; // Text -> object
    if (typeof parsed.baseUrl !== "string" || typeof parsed.apiKey !== "string") return null; // Kharab data
    return { baseUrl: parsed.baseUrl, apiKey: parsed.apiKey, remember: Boolean(parsed.remember) };
  }, null);
}

// Connection save karo (remember ke hisab se jagah chuno)
export function saveConnection(connection: Connection): void {
  safe(() => {
    clearConnection(); // Pehle purana saaf (dono jagah)
    const target = connection.remember ? localStorage : sessionStorage; // Kahan rakhna hai
    target.setItem(CONNECTION_KEY, JSON.stringify(connection));
  }, undefined);
}

// Connection mita do (disconnect)
export function clearConnection(): void {
  safe(() => {
    sessionStorage.removeItem(CONNECTION_KEY);
    localStorage.removeItem(CONNECTION_KEY);
  }, undefined);
}

// Preferences padho (kharab ho to defaults)
export function loadPreferences(): Preferences {
  return safe(() => {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      refreshSeconds: typeof parsed.refreshSeconds === "number" ? parsed.refreshSeconds : DEFAULT_PREFERENCES.refreshSeconds,
      approverName: typeof parsed.approverName === "string" ? parsed.approverName : DEFAULT_PREFERENCES.approverName,
    };
  }, DEFAULT_PREFERENCES);
}

// Preferences save karo
export function savePreferences(preferences: Preferences): void {
  safe(() => localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)), undefined);
}
