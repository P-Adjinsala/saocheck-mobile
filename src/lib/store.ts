import { useCallback, useSyncExternalStore } from "react";

/*
 * Données gardées sur le téléphone uniquement : vérifications enregistrées, envois à la rédaction,
 * notifications lues, préférences. Rien n'est envoyé au serveur.
 * Si le stockage est indisponible, l'application fonctionne quand même, le temps de la session.
 */

const PREFIX = "saocheck:app:";
const EVENT = "saocheck:app-store";
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

export function readStored<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStored<T>(key: string, value: T) {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    window.localStorage.setItem(PREFIX + key, raw);
  } catch {
    /* stockage indisponible : la valeur reste en mémoire */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Valeur gardée sur l'appareil, relue à chaque changement (même depuis un autre écran). */
export function useStored<T>(key: string, fallback: T): [T, (value: T) => void] {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  const set = useCallback((next: T) => writeStored(key, next), [key]);
  return [value, set];
}

// ---------------------------------------------------------------------------
// Vérifications enregistrées
// ---------------------------------------------------------------------------

export type SavedItem = { slug: string; title: string; verdict: string; thematique: string; publishedAt: string };

export function useSaved() {
  const [items, setItems] = useStored<SavedItem[]>("saved", []);
  const isSaved = (slug: string) => items.some((item) => item.slug === slug);
  const toggle = (item: SavedItem) =>
    setItems(isSaved(item.slug) ? items.filter((entry) => entry.slug !== item.slug) : [item, ...items]);
  const remove = (slug: string) => setItems(items.filter((entry) => entry.slug !== slug));
  return { items, isSaved, toggle, remove };
}

// ---------------------------------------------------------------------------
// Envois à la rédaction (« Mes signalements »)
// ---------------------------------------------------------------------------

export type SentReport = { id: string; text: string; sentAt: string; withCapture: boolean };

export function useReports() {
  const [items, setItems] = useStored<SentReport[]>("reports", []);
  const add = (report: Omit<SentReport, "id" | "sentAt">) =>
    setItems([{ ...report, id: crypto.randomUUID(), sentAt: new Date().toISOString() }, ...items].slice(0, 50));
  return { items, add };
}

// ---------------------------------------------------------------------------
// Préférences
// ---------------------------------------------------------------------------

export type Preferences = { dataSaver: boolean };

export const usePreferences = () => useStored<Preferences>("preferences", { dataSaver: false });

/** Accueil déjà vu : l'écran de bienvenue ne s'affiche qu'au premier lancement. */
export const useWelcomed = () => useStored<boolean>("welcomed", false);

/** Date de la dernière lecture des nouveautés (écran Notifications). */
export const useLastSeen = () => useStored<string>("last-seen", "");
