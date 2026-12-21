/*
 * Personnages plats de l'écran « Nous contacter » (dessins originaux, couleurs de l'application) :
 * une lectrice assise qui lit sur son téléphone, un lecteur debout qui écrit à la rédaction.
 */

const SKIN = "#B97A57";
const SKIN_SHADE = "#A06646";
const HAIR = "#1F2023";

export function SeatedReader({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 120" className={className} aria-hidden="true">
      <ellipse cx="58" cy="114" rx="46" ry="5" fill="#AF101A" opacity="0.12" />
      {/* jambes repliées */}
      <path d="M44 100 L80 74 L90 104" fill="none" stroke="#F2B7BC" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="94" cy="107" rx="10" ry="5" fill="#2B2D31" />
      {/* buste */}
      <path d="M26 104 Q24 80 36 62 Q46 52 58 58 Q66 64 62 84 L60 104 Z" fill="#AF101A" />
      {/* foulard */}
      <path d="M34 44 Q36 26 52 25 Q68 26 68 44 Q66 56 58 60 L40 60 Q33 54 34 44 Z" fill="#D9434E" />
      {/* visage penché vers le téléphone */}
      <circle cx="54" cy="44" r="10.5" fill={SKIN} />
      <path d="M43 42 Q44 30 55 30 Q65 31 66 41 Q60 36 51 37 Q46 38 43 42 Z" fill="#D9434E" />
      {/* bras et téléphone */}
      <path d="M50 70 L70 80 L76 62" fill="none" stroke="#8A0D15" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="76.5" cy="60" r="3.6" fill={SKIN_SHADE} />
      <rect x="71" y="45" width="11" height="17" rx="2.5" fill="#2B2D31" transform="rotate(14 76 53)" />
      <rect x="73" y="47.5" width="7" height="11" rx="1.2" fill="#F6E7E8" transform="rotate(14 76 53)" />
    </svg>
  );
}

export function StandingWriter({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 182" className={className} aria-hidden="true">
      <ellipse cx="40" cy="176" rx="30" ry="4.5" fill="#AF101A" opacity="0.12" />
      {/* jambes */}
      <path d="M34 118 L31 168" stroke="#3A3C42" strokeWidth="11" strokeLinecap="round" />
      <path d="M46 118 L50 168" stroke="#3A3C42" strokeWidth="11" strokeLinecap="round" />
      <ellipse cx="28" cy="171" rx="9" ry="4.5" fill="#AF101A" />
      <ellipse cx="53" cy="171" rx="9" ry="4.5" fill="#AF101A" />
      {/* chemise */}
      <path d="M24 72 Q40 62 56 72 L54 124 L26 124 Z" fill="#D9434E" />
      <path d="M36 66 L40 76 L44 66" fill="none" stroke="#F6E7E8" strokeWidth="2" strokeLinejoin="round" />
      {/* bras : l'un le long du corps, l'autre tient le téléphone */}
      <path d="M27 76 L22 110" stroke="#C23843" strokeWidth="8" strokeLinecap="round" />
      <circle cx="21.5" cy="112" r="3.6" fill={SKIN_SHADE} />
      <path d="M53 76 L62 96 L56 66" fill="none" stroke="#C23843" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="56" cy="64" r="3.6" fill={SKIN_SHADE} />
      <rect x="51" y="47" width="10" height="16" rx="2.5" fill="#2B2D31" />
      <rect x="53" y="49.5" width="6" height="10" rx="1.2" fill="#F6E7E8" />
      {/* tête */}
      <rect x="36" y="54" width="8" height="10" rx="3" fill={SKIN_SHADE} />
      <circle cx="40" cy="46" r="11" fill={SKIN} />
      <path d="M29 44 Q29 32 40 32 Q51 32 51 42 Q47 37 40 38 Q33 38 29 44 Z" fill={HAIR} />
    </svg>
  );
}
