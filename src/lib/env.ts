/*
 * Adresses utilisées par l'application.
 * Dans le téléphone, l'application est servie depuis https://localhost : les chemins relatifs renvoyés par l'API
 * (images, fichiers) doivent être complétés avec l'adresse du serveur.
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "");

/** Origine du serveur de l'API (« https://www.saocheck.org »), ou "" en développement (même origine, proxy Vite). */
export const API_ORIGIN = /^https?:\/\//.test(API_BASE) ? new URL(API_BASE).origin : "";

/** Adresse publique du site, pour les liens partagés. */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://www.saocheck.org").replace(/\/+$/, "");

/** Adresse utilisable d'une image ou d'un fichier renvoyé par l'API. */
export function mediaUrl(path: string | undefined | null): string | undefined {
  if (!path) return undefined;
  if (/^(https?:|data:|blob:)/.test(path) || !path.startsWith("/api/")) return path;
  return `${API_ORIGIN}${path}`;
}

/** Lien public d'une vérification, tel qu'il est partagé. */
export const factCheckLink = (slug: string) => `${SITE_URL}/verifications/${encodeURIComponent(slug)}`;
