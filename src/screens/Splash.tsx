import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logoName from "../assets/logo-name.png";
import { readStored } from "../lib/store";

/*
 * Écran d'ouverture : le logo SaoCheck seul, qui se dessine en un peu plus de 3 secondes.
 * Cadre rouge → loupe → coche verte → nom, puis l'accueil (ou la bienvenue au premier lancement).
 * Le logo est redessiné en SVG d'après le fichier officiel ; le nom reste l'image d'origine.
 */

const DURATION = 3600;

const firstScreen = () => (readStored("welcomed", false) ? "/accueil" : "/bienvenue");

const STYLE = `
.lg-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: lg-draw var(--d) cubic-bezier(.65,0,.35,1) var(--t) forwards; }
.lg-fill { opacity: 0; animation: lg-fade .35s ease var(--t) forwards; }
.lg-gap { opacity: 0; animation: lg-fade .01s linear var(--t) forwards; }
.lg-name { clip-path: inset(0 100% 0 0); animation: lg-wipe .8s cubic-bezier(.65,0,.35,1) 2.15s forwards; }
.lg-all { transform-origin: 50% 45%; animation: lg-settle .7s cubic-bezier(.2,.8,.2,1) 2.95s both; }
.lg-shine { opacity: 0; animation: lg-ring .9s ease-out 1.55s forwards; transform-origin: 290px 245px; }
@keyframes lg-draw { to { stroke-dashoffset: 0; } }
@keyframes lg-fade { to { opacity: 1; } }
@keyframes lg-wipe { to { clip-path: inset(0 0 0 0); } }
@keyframes lg-settle { 0% { transform: scale(1); } 45% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes lg-ring { 0% { opacity: .5; transform: scale(.9); } 100% { opacity: 0; transform: scale(1.35); } }
@media (prefers-reduced-motion: reduce) {
  .lg-draw { stroke-dashoffset: 0; animation: none; }
  .lg-fill, .lg-gap { opacity: 1; animation: none; }
  .lg-name { clip-path: none; animation: none; }
  .lg-all, .lg-shine { animation: none; }
}
`;

export default function Splash() {
  const navigate = useNavigate();
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => navigate(firstScreen(), { replace: true }), reduced ? 1200 : DURATION);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <button type="button" onClick={() => navigate(firstScreen(), { replace: true })} aria-label="SaoCheck — ouvrir l'application" className="flex flex-1 items-center justify-center border-0 bg-white">
      <style>{STYLE}</style>
      <svg viewBox="112 132 330 284" className="lg-all w-[72%] max-w-[320px]" role="img" aria-label="SaoCheck">
        {/* Cadre rouge (bulle d'écran), dessiné depuis le haut à gauche */}
        <rect
          className="lg-draw"
          style={{ ["--t" as string]: "0.15s", ["--d" as string]: "1s" }}
          pathLength={1}
          x="163"
          y="151"
          width="227"
          height="149"
          rx="17"
          fill="none"
          stroke="#F70300"
          strokeWidth="4.2"
        />
        {/* Coupures du trait du haut, comme sur le logo */}
        <g className="lg-gap" style={{ ["--t" as string]: "0.55s" }} fill="#fff">
          <rect x="202" y="146" width="7" height="10" />
          <rect x="237" y="146" width="5" height="10" />
          <rect x="262" y="146" width="13" height="10" />
        </g>
        {/* Loupe : verre blanc par-dessus le cadre, puis le cercle et le manche */}
        <circle className="lg-fill" style={{ ["--t" as string]: "0.95s" }} cx="290" cy="245" r="66" fill="#fff" />
        <circle className="lg-shine" cx="290" cy="245" r="70" fill="none" stroke="#F70300" strokeWidth="3" />
        <circle
          className="lg-draw"
          style={{ ["--t" as string]: "0.9s", ["--d" as string]: "0.75s" }}
          pathLength={1}
          cx="290"
          cy="245"
          r="65"
          fill="none"
          stroke="#000"
          strokeWidth="8.5"
          transform="rotate(130 290 245)"
        />
        <line
          className="lg-draw"
          style={{ ["--t" as string]: "1.45s", ["--d" as string]: "0.15s" }}
          pathLength={1}
          x1="245"
          y1="293"
          x2="231"
          y2="308"
          stroke="#000"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          className="lg-draw"
          style={{ ["--t" as string]: "1.58s", ["--d" as string]: "0.3s" }}
          pathLength={1}
          x1="231"
          y1="309"
          x2="204"
          y2="337"
          stroke="#000"
          strokeWidth="13.5"
          strokeLinecap="round"
        />
        {/* Coche verte */}
        <polyline
          className="lg-draw"
          style={{ ["--t" as string]: "1.75s", ["--d" as string]: "0.45s" }}
          pathLength={1}
          points="265,241 280,256 325,220"
          fill="none"
          stroke="#08E808"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Nom « SaoCheck », révélé de gauche à droite */}
        <image className="lg-name" href={logoName} x="121" y="355" width="312" height="51" />
      </svg>
    </button>
  );
}
