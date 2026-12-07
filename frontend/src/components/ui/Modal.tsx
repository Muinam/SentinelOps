// Modal.tsx
// Is file ka kaam: dialog (popup). Accessibility ka khayal: Esc se band, bahar click se band, Tab dialog ke andar hi
// ghoomta hai, aur band hone par focus wapas wahin jata hai jahan se khula tha.

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom"; // Dialog ko <body> ke upar dikhane ke liye
import { X } from "lucide-react";

interface ModalProps {
  open: boolean; // Khula hai?
  title: string; // Dialog ka title
  onClose: () => void; // Band karne ka kaam
  children: ReactNode; // Andar ka content
  footer?: ReactNode; // Neeche ke buttons
}

// Dialog ke andar jin cheezon par focus ja sakta hai
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null); // Dialog ka element
  const titleId = useId(); // Title ka unique ID (aria ke liye)
  const closeRef = useRef(onClose); // onClose ko ref me rakho taake effect bar bar na chale
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null; // Pehle focus kahan tha
    const dialog = dialogRef.current;
    // Pehla input/button par focus (X button ke baad wala), warna dialog par
    const first = dialog?.querySelector<HTMLElement>("input, textarea, select") ?? dialog?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? dialog)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeRef.current(); // Esc se band
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)); // Focus hone wali cheezein
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault(); // Pehle se peeche -> aakhri par
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault(); // Aakhri se aage -> pehle par
        firstItem.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // Peeche ka page scroll na ho
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus(); // Focus wapas
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    // Bahar (andhere hisse par) click se band
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div ref={dialogRef} className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="modal__header">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {footer ? <footer className="modal__footer">{footer}</footer> : null}
      </div>
    </div>,
    document.body,
  );
}
