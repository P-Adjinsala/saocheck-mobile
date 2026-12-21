import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BackIcon, ChevronIcon } from "./icons";
import type { Tab } from "./TabBar";

/* Pièces communes des écrans : cadre, en-têtes fixes, feuilles, barres d'action, états vides. */

/** Écran : zone qui défile, puis la barre d'onglets (ou une barre d'action fixe). */
/*
 * Écran : zone qui défile (ou zone fixe, `fixed`, quand l'écran gère lui-même ce qui défile),
 * puis une éventuelle barre d'action. La barre d'onglets est rendue une seule fois par App,
 * selon l'adresse ; `tab` indique l'onglet de l'écran, pour mémoire.
 */
export function Screen({ footer, fab, children, label, fixed = false }: { tab?: Tab; footer?: ReactNode; fab?: ReactNode; children: ReactNode; label?: string; fixed?: boolean }) {
  return (
    <>
      <main className={fixed ? "flex min-h-0 flex-1 flex-col overflow-hidden" : "screen-scroll"} aria-label={label}>
        {children}
      </main>
      {fab}
      {footer}
    </>
  );
}

export function BackButton({ to, light = false, plain = false }: { to?: string; light?: boolean; plain?: boolean }) {
  const navigate = useNavigate();
  const look = light ? "glass" : plain ? "bg-transparent -ml-2" : "bg-white shadow-card";
  return (
    <button
      type="button"
      aria-label="Retour"
      onClick={() => (to ? navigate(to) : window.history.length > 1 ? navigate(-1) : navigate("/"))}
      className={`tap flex h-11 w-11 flex-none items-center justify-center rounded-2xl border-0 ${look}`}
    >
      <BackIcon size={22} />
    </button>
  );
}

/** En-tête clair et fixe : retour à gauche, titre centré, action à droite. */
export function Header({ title, back, right, children }: { title?: string; back?: string | true; right?: ReactNode; children?: ReactNode }) {
  return (
    <header className="light-header">
      <div className="grid grid-cols-[44px_1fr_auto] items-center gap-2">
        <span>{back && <BackButton plain to={back === true ? undefined : back} />}</span>
        {title ? <h1 className="truncate text-center text-[18px] font-semibold">{title}</h1> : <span />}
        <span className="flex min-w-11 justify-end">{right}</span>
      </div>
      {children}
    </header>
  );
}

/**
 * En-tête bleu nuit des onglets principaux : bouton à gauche, titre centré, bouton à droite,
 * puis un sélecteur ou une recherche ; le raccord en S vers le fond clair suit.
 */
export function DarkHeader({ title, subtitle, left, right, children }: { title?: string; subtitle?: string; left?: ReactNode; right?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <header className="dark-header">
        {(title || left || right) && (
          <div className="grid grid-cols-[44px_1fr_44px] items-center gap-2">
            <span className="flex">{left}</span>
            <span className="min-w-0 text-center">
              {title && <h1 className="truncate text-[19px] font-semibold">{title}</h1>}
              {subtitle && <p className="truncate text-xs text-white/60">{subtitle}</p>}
            </span>
            <span className="flex justify-end">{right}</span>
          </div>
        )}
        {children && <div className="mt-[18px]">{children}</div>}
      </header>
      <div className="sheet-curve" aria-hidden="true" />
    </>
  );
}

/** Bouton d'icône de l'en-tête bleu nuit (lien ou action). */
export const headerIconClass = "tap flex h-11 w-11 items-center justify-center rounded-2xl border-0 bg-transparent text-white";

/** Bouton flottant carré, au-dessus de la barre d'onglets. */
export function Fab({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  return (
    <Link to={to} aria-label={label} className="fab tap" style={{ bottom: "calc(var(--bottom) + 122px)" }}>
      {children}
    </Link>
  );
}

/** Titre de section discret (« Amis », « Groupes » dans Modychat). */
export function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-[13px] font-medium text-muted">{children}</p>
      {action}
    </div>
  );
}

/** Lien « Voir plus › » en corail. */
export function MoreLink({ to, children = "Voir plus" }: { to: string; children?: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand">
      {children} <ChevronIcon size={15} stroke={2.4} />
    </Link>
  );
}

export function Body({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-col gap-4 px-5 pt-4 pb-7 ${className}`}>{children}</div>;
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {action}
    </div>
  );
}

/** Feuille qui monte du bas de l'écran, avec un fond assombri. */
export function Sheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <button type="button" aria-label="Fermer" onClick={onClose} className="anim-fade absolute inset-0 z-40 border-0 bg-[#1C1D21]/55" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="anim-sheet absolute inset-x-0 bottom-0 z-50 max-h-[88%] overflow-y-auto rounded-t-[32px] bg-white px-5 pt-2.5 shadow-[0_-10px_40px_rgba(17,24,39,0.2)]"
        style={{ paddingBottom: "calc(var(--bottom) + 24px)" }}
      >
        <div className="mx-auto mb-3.5 h-[5px] w-10 rounded-full bg-gray-200" />
        {children}
      </div>
    </>
  );
}

/** Barre d'action fixe en bas (fiches) : information à gauche, bouton pilule à droite. */
export function ActionBar({ small, big, color = "#1E2139", children }: { small: string; big: string; color?: string; children: ReactNode }) {
  return (
    <div
      className="z-10 flex flex-none items-center gap-4 rounded-t-[28px] bg-white px-5 pt-3.5 shadow-[0_-8px_30px_rgba(17,24,39,0.10)]"
      style={{ paddingBottom: "calc(var(--bottom) + 16px)" }}
    >
      <span className="flex-none">
        <span className="block text-xs text-muted">{small}</span>
        <span className="mt-0.5 block text-lg font-semibold" style={{ color }}>
          {big}
        </span>
      </span>
      {children}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-[18px] w-[18px] animate-spin rounded-full border-[2.5px] border-current border-t-transparent ${className}`} />;
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="card anim-fade px-5 py-8 text-center">
      <p className="text-[15px] font-semibold">{title}</p>
      {text && <p className="mt-1.5 text-[13px] leading-5 text-muted">{text}</p>}
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card px-5 py-6 text-center">
      <p className="text-[15px] font-semibold">Chargement impossible</p>
      <p className="mt-1.5 text-[13px] leading-5 text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-dark mt-4 h-11 text-sm">
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-[20px] bg-[#E4E5E9] ${className}`} />;
}

/** Puce de filtre en forme de pilule. */
export function Chip({ active, onClick, children, dark = false }: { active: boolean; onClick: () => void; children: ReactNode; dark?: boolean }) {
  const look = dark
    ? active
      ? "bg-coal-deep text-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)]"
      : "bg-transparent text-white/70"
    : active
      ? "bg-coal text-white shadow-[0_6px_16px_rgba(17,24,39,0.18)]"
      : "bg-white text-gray-700 shadow-card";
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={`tap flex h-10 items-center gap-2 rounded-[14px] border-0 px-4 text-[13px] font-medium ${look}`}>
      {children}
    </button>
  );
}

/** Bandeau hors ligne : contenu affiché depuis la copie gardée sur le téléphone. */
export function OfflineNote({ savedAt }: { savedAt: string | null }) {
  if (!savedAt) return null;
  const date = new Date(savedAt);
  const when = Number.isNaN(date.getTime())
    ? ""
    : ` le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  return (
    <p role="status" className="anim-fade flex items-center gap-2.5 rounded-2xl bg-coal px-3.5 py-2.5 text-[12.5px] text-white">
      <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[#F59E0B]" />
      Hors ligne · copie enregistrée{when}
    </p>
  );
}
