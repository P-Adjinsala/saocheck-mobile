import { THEMATIQUES_BY_KEY, VERDICTS_BY_KEY } from "@platform/constants/editorial";
import exagere from "@platform/assets/verdicts/exagere.webp";
import faux from "@platform/assets/verdicts/faux.webp";
import horsContexte from "@platform/assets/verdicts/hors-contexte.webp";
import nonProuve from "@platform/assets/verdicts/non-prouve.webp";
import satire from "@platform/assets/verdicts/satire.webp";
import sousEstime from "@platform/assets/verdicts/sous-estime.webp";
import trompeur from "@platform/assets/verdicts/trompeur.webp";
import vrai from "@platform/assets/verdicts/vrai.webp";

/*
 * Verdicts officiels de SaoCheck (libellés de la plateforme) avec leur tampon et la teinte de fond des cartes.
 */

const STAMPS: Record<string, string> = {
  vrai,
  faux,
  trompeur,
  "non-prouve": nonProuve,
  "hors-contexte": horsContexte,
  satire,
  exagere,
  "sous-estime": sousEstime,
};

const TINTS: Record<string, string> = {
  vrai: "#E6F2EA",
  faux: "#F6E7E8",
  trompeur: "#FBEDE3",
  "non-prouve": "#E9EBEE",
  "hors-contexte": "#E3EEF0",
  satire: "#EEE8F6",
  exagere: "#FBF1DF",
  "sous-estime": "#E4ECF7",
};

/** Couleur du texte du verdict, lisible sur fond blanc. */
const INKS: Record<string, string> = {
  vrai: "#1E7A3E",
  faux: "#AF101A",
  trompeur: "#B4520F",
  "non-prouve": "#4B5563",
  "hors-contexte": "#0F6B78",
  satire: "#6B3FA0",
  exagere: "#9A6400",
  "sous-estime": "#1D4E9E",
};

/** Version vive de la couleur, lisible sur l'en-tête sombre (pastilles des filtres). */
const GLOWS: Record<string, string> = {
  vrai: "#34C26B",
  faux: "#F0444F",
  trompeur: "#F28C38",
  "non-prouve": "#A3A9B4",
  "hors-contexte": "#2BB3C4",
  satire: "#A97BE8",
  exagere: "#F2B33D",
  "sous-estime": "#5B95F8",
};

export type VerdictStyle = { key: string; label: string; description: string; stamp?: string; tint: string; ink: string; glow: string };

export function verdictOf(key: string | undefined | null): VerdictStyle {
  const k = key ?? "";
  const verdict = VERDICTS_BY_KEY[k];
  return {
    key: k,
    label: verdict?.label ?? "Verdict",
    description: verdict?.description ?? "",
    stamp: STAMPS[k],
    tint: TINTS[k] ?? "#EDEEF1",
    ink: INKS[k] ?? "#374151",
    glow: GLOWS[k] ?? "#D1D5DB",
  };
}

export const thematiqueLabel = (key: string | undefined | null) => (key && THEMATIQUES_BY_KEY[key]?.label) || "";
