import { useEffect } from "react";
import type { FactCheck, FactCheckCard } from "@platform/types/factCheck";
import { api, isApiError, toSearch } from "@platform/services/api";
import type { FactCheckFilters, FactCheckPage } from "@platform/services/factChecks";
import { useApiQuery } from "@platform/services/useApiQuery";

/*
 * Hors ligne : les vérifications lues sont gardées sur le téléphone.
 * Chaque lecture réussie est enregistrée ; sans réseau, l'application affiche la dernière copie,
 * avec sa date. Les dernières vérifications publiées sont aussi téléchargées en avance (sauf
 * « Économiser les données »), pour pouvoir les ouvrir sans connexion.
 */

const PREFIX = "saocheck:offline:";
const INDEX = `${PREFIX}index`;
const MAX_ENTRIES = 60;

type Entry<T> = { at: string; data: T };
export type Cached<T> = { data: T; savedAt: string | null };

function readEntry<T>(key: string): Entry<T> | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as Entry<T>) : null;
  } catch {
    return null;
  }
}

function writeEntry<T>(key: string, data: T) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ at: new Date().toISOString(), data }));
    // Index du plus récent au plus ancien ; les copies les plus anciennes partent au-delà de MAX_ENTRIES.
    const index = (JSON.parse(window.localStorage.getItem(INDEX) ?? "[]") as string[]).filter((k) => k !== key);
    index.unshift(key);
    for (const old of index.splice(MAX_ENTRIES)) window.localStorage.removeItem(PREFIX + old);
    window.localStorage.setItem(INDEX, JSON.stringify(index));
  } catch {
    /* stockage plein ou indisponible : l'application reste utilisable en ligne */
  }
}

const isOffline = (error: unknown) => isApiError(error, 0) || error instanceof TypeError;

/** Lecture réseau, enregistrée ; copie du téléphone si le réseau manque. */
async function withOffline<T>(key: string, load: () => Promise<T>): Promise<Cached<T>> {
  try {
    const data = await load();
    writeEntry(key, data);
    return { data, savedAt: null };
  } catch (error) {
    const entry = isOffline(error) ? readEntry<T>(key) : null;
    if (entry) return { data: entry.data, savedAt: entry.at };
    throw error;
  }
}

/** L'API écrit `null` pour un champ vide ; les types du portail utilisent des champs facultatifs. */
function withoutNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withoutNulls) as T;
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) if (entry !== null) result[key] = withoutNulls(entry);
    return result as T;
  }
  return value;
}

const getList = (filters: FactCheckFilters, signal?: AbortSignal) =>
  api.get<FactCheckPage>("/public/fact-checks", { query: filters, signal }).then(withoutNulls);
const getOne = (slug: string, signal?: AbortSignal) =>
  api.get<FactCheck>(`/public/fact-checks/${encodeURIComponent(slug)}`, { signal }).then(withoutNulls);

/** Liste de vérifications publiées, disponible hors ligne. */
export function useFactCheckList(filters: FactCheckFilters, { enabled = true, keepPrevious = false } = {}) {
  const key = `fact-checks${toSearch(filters)}`;
  const query = useApiQuery(enabled ? `offline:${key}` : null, (signal) => withOffline(key, () => getList(filters, signal)), { keepPrevious });
  return { ...query, data: query.data?.data, savedAt: query.data?.savedAt ?? null };
}

/** Dernières vérifications publiées, disponibles hors ligne. */
export function useLatest(limit: number) {
  const query = useFactCheckList({ limit, lang: "fr" });
  return { ...query, items: query.data?.items ?? [] };
}

/** Une vérification, disponible hors ligne si elle a déjà été lue ou téléchargée. */
export function useFactCheckOffline(slug: string | undefined) {
  const key = `fact-check/${slug}`;
  const query = useApiQuery(slug ? `offline:${key}` : null, (signal) => withOffline(key, () => getOne(slug as string, signal)));
  const notFound = !slug || isApiError(query.error, 404);
  return { ...query, factCheck: query.data?.data, savedAt: query.data?.savedAt ?? null, notFound, error: notFound ? null : query.error };
}

/** Toutes les vérifications publiées (pour « Vérifier »), copie du téléphone sans réseau. */
export function withPublishedCache(load: () => Promise<FactCheckCard[]>) {
  return withOffline("published-all", load);
}

/** Télécharge en avance les vérifications récentes qui ne sont pas encore sur le téléphone. */
export function usePrefetch(items: FactCheckCard[], enabled: boolean) {
  useEffect(() => {
    if (!enabled || items.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      for (const item of items.slice(0, 10)) {
        if (cancelled) return;
        const entry = readEntry<FactCheck>(`fact-check/${item.slug}`);
        if (entry && (entry.data.updatedAt ?? entry.data.publishedAt) >= (item.updatedAt ?? item.publishedAt)) continue;
        try {
          writeEntry(`fact-check/${item.slug}`, await getOne(item.slug));
        } catch {
          return; // réseau coupé : on réessaiera à la prochaine ouverture
        }
      }
    }, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [items, enabled]);
}
