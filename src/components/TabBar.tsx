import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { NavLink } from "react-router-dom";
import { HomeIcon, LearnIcon, ListIcon, SearchCheckIcon, UserIcon } from "./icons";

/*
 * Barre de navigation : l'onglet actif sort de la barre dans un cercle rouge, posé dans un creux.
 * Le creux et le cercle glissent d'un onglet à l'autre (la barre reste montée entre les écrans).
 */

export type Tab = "accueil" | "verifier" | "verifications" | "apprendre" | "profil";

const TABS: { key: Tab; to: string; label: string; Icon: typeof HomeIcon }[] = [
  { key: "accueil", to: "/accueil", label: "Accueil", Icon: HomeIcon },
  { key: "verifier", to: "/verifier", label: "Vérifier", Icon: SearchCheckIcon },
  { key: "verifications", to: "/verifications", label: "Vérifications", Icon: ListIcon },
  { key: "apprendre", to: "/apprendre", label: "Apprendre", Icon: LearnIcon },
  { key: "profil", to: "/profil", label: "Profil", Icon: UserIcon },
];

const BAR = 66; // hauteur de la barre
const RADIUS = 22; // coins de la barre
const NOTCH = 36; // demi-largeur du creux au niveau du bord
const DEPTH = 34; // profondeur du creux
const CIRCLE = 54; // diamètre du cercle actif
const INSET = 22; // marge intérieure : le creux des onglets du bord ne mord pas les coins

/** Contour de la barre, avec le creux centré sur cx. */
function barPath(width: number, cx: number): string {
  const r = RADIUS;
  const left = cx - NOTCH - 14;
  const right = cx + NOTCH + 14;
  // Près d'un bord, le coin s'arrondit moins pour laisser la place au creux.
  const rl = Math.max(6, Math.min(r, left));
  const rr = Math.max(6, Math.min(r, width - right));
  return [
    `M0 ${r}`,
    `Q0 0 ${rl} 0`,
    `L${left} 0`,
    `C${cx - NOTCH - 4} 0 ${cx - NOTCH + 2} ${DEPTH} ${cx} ${DEPTH}`,
    `C${cx + NOTCH - 2} ${DEPTH} ${cx + NOTCH + 4} 0 ${right} 0`,
    `L${width - rr} 0`,
    `Q${width} 0 ${width} ${r}`,
    `L${width} ${BAR - r}`,
    `Q${width} ${BAR} ${width - r} ${BAR}`,
    `L${r} ${BAR}`,
    `Q0 ${BAR} 0 ${BAR - r}`,
    "Z",
  ].join(" ");
}

export default function TabBar({ active }: { active: Tab }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const index = Math.max(0, TABS.findIndex((tab) => tab.key === active));
  const slot = (width - 2 * INSET) / TABS.length;
  const cx = INSET + slot * index + slot / 2;
  const ActiveIcon = TABS[index].Icon;
  const motion = "0.45s cubic-bezier(.2,.8,.2,1)";

  return (
    <nav aria-label="Navigation principale" className="relative z-10 flex-none px-3 pt-7" style={{ paddingBottom: "calc(var(--bottom) + 10px)" }}>
      <div ref={box} className="relative" style={{ height: BAR }}>
        {width > 0 && (
          <>
            <svg width={width} height={BAR} className="absolute inset-0 overflow-visible drop-shadow-[0_8px_18px_rgba(17,24,39,0.22)]" aria-hidden="true">
              <path d={barPath(width, cx)} fill="#2B2D31" style={{ d: `path("${barPath(width, cx)}")`, transition: `d ${motion}` } as CSSProperties} />
            </svg>
            {/* Cercle de l'onglet actif, posé dans le creux. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center justify-center rounded-full bg-brand text-white shadow-[0_8px_18px_rgba(175,16,26,0.45)]"
              style={{ width: CIRCLE, height: CIRCLE, top: DEPTH - 6 - CIRCLE, left: cx - CIRCLE / 2, transition: `left ${motion}` }}
            >
              <span key={active} className="anim-pop flex">
                <ActiveIcon size={24} stroke={2} />
              </span>
            </span>
          </>
        )}
        <ul className="relative grid h-full grid-cols-5" style={{ paddingInline: INSET }}>
          {TABS.map(({ key, to, label, Icon }) => {
            const on = key === active;
            return (
              <li key={key} className="flex">
                <NavLink
                  to={to}
                  aria-label={label}
                  aria-current={on ? "page" : undefined}
                  className="tap flex min-w-0 flex-1 flex-col items-center justify-end gap-1 pb-2.5 text-[10px] font-medium whitespace-nowrap text-[#B8BCC4]"
                >
                  <span className={`flex h-6 items-center transition-opacity duration-300 ${on ? "opacity-0" : "opacity-100"}`}>
                    <Icon size={21} stroke={1.8} />
                  </span>
                  <span className={`transition-colors duration-300 ${on ? "font-semibold text-white" : ""}`}>{label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/** Onglet actif selon l'adresse ; null : écran sans barre (fiche, cours, connexion, ouverture). */
export function tabForPath(path: string): Tab | null {
  if (path === "/accueil" || path === "/notifications") return "accueil";
  if (path.startsWith("/verifier") || path === "/image" || path.startsWith("/equipe/alertes") || path.startsWith("/equipe/investigations")) return "verifier";
  if (path === "/verifications" || path === "/themes" || path === "/recherche") return "verifications";
  if (path === "/apprendre" || path === "/attestations") return "apprendre";
  if (["/profil", "/signalements", "/enregistrees", "/a-propos", "/confidentialite", "/contact"].includes(path)) return "profil";
  return null;
}
