// Toast.tsx
// Is file ka kaam: chhote notifications (kamyabi/error) jo kuch second baad khud gayab ho jate hain.

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react"; // Icons

export type ToastTone = "success" | "danger" | "info" | "warning"; // Notification ka rang

interface ToastItem {
  id: number; // Har toast ki pehchan
  tone: ToastTone;
  title: string; // Mukhya line
  message?: string; // Tafseel (optional)
}

interface ToastApi {
  push: (toast: Omit<ToastItem, "id">) => void; // Naya toast dikhao
  dismiss: (id: number) => void; // Ek toast hatao
}

const ToastContext = createContext<ToastApi | null>(null); // Context (provider ke andar hi milta hai)

// Rang ke hisab se icon
const ICONS = { success: CheckCircle2, danger: XCircle, info: Info, warning: AlertTriangle } as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]); // Abhi dikhne wale toasts
  const nextId = useRef(1); // Agla ID

  // Toast hatao
  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  // Toast dikhao aur kuch der baad hata do (error zyada der tak)
  const push = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = nextId.current++; // Naya ID
      setItems((current) => [...current, { ...toast, id }].slice(-4)); // Zyada se zyada 4
      window.setTimeout(() => dismiss(id), toast.tone === "danger" ? 9000 : 5500);
    },
    [dismiss],
  );

  // API object ek hi dafa banta hai (taake dusre hooks bar bar re-run na hon)
  const api = useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Screen reader ko naye toasts ki khabar dene wala region */}
      <div className="toasts" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((item) => {
          const Icon = ICONS[item.tone]; // Is toast ka icon
          return (
            <div key={item.id} className={`toast toast--${item.tone}`} role="status">
              <Icon size={18} aria-hidden="true" />
              <div className="toast__body">
                <strong>{item.title}</strong>
                {item.message ? <p>{item.message}</p> : null}
              </div>
              <button type="button" className="icon-btn" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// Toast dikhane ka hook
export function useToast(): ToastApi {
  const context = useContext(ToastContext); // Provider se lo
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
