import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

/* Petit message de confirmation en bas de l'écran (« Lien copié »). */

const ToastContext = createContext<(message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(null), 2400);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-5 z-[60]" style={{ bottom: "calc(var(--bottom) + 124px)" }}>
        {message && (
          <div role="status" className="anim-rise flex items-center gap-2.5 rounded-2xl bg-coal px-4 py-3.5 text-[13.5px] font-medium text-white shadow-[0_10px_30px_rgba(17,24,39,0.3)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7BD88F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            {message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
