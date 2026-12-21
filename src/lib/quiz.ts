import { useSyncExternalStore } from "react";

/*
 * Résultats des quiz des cours EMI, gardés sur le téléphone.
 * Même clé que le site (« saocheck:emi-quiz:<cours> ») : un seul format pour le portail et l'application.
 */

export type QuizResult = { good: number; total: number; percent: number };

const KEY = (slug: string) => `saocheck:emi-quiz:${slug}`;
const EVENT = "saocheck:emi-quiz";
export const DEFAULT_PASS_SCORE = 80;

function readRaw(slug: string): string | null {
  try {
    return window.localStorage.getItem(KEY(slug));
  } catch {
    return null;
  }
}

function parse(raw: string | null): QuizResult | null {
  try {
    const value = JSON.parse(raw ?? "null");
    return value && Number.isInteger(value.good) && Number.isInteger(value.total) ? value : null;
  } catch {
    return null;
  }
}

export const readQuizResult = (slug: string) => parse(readRaw(slug));

export function saveQuizResult(slug: string, result: QuizResult) {
  try {
    window.localStorage.setItem(KEY(slug), JSON.stringify(result));
  } catch {
    /* stockage indisponible : le résultat vaut pour la visite */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Résultats de plusieurs cours, relus à chaque nouveau quiz. */
export function useQuizResults(slugs: string[]): Record<string, QuizResult | null> {
  const raw = useSyncExternalStore(subscribe, () => slugs.map(readRaw).join("\u0000"), () => "");
  const parts = raw.split("\u0000");
  return Object.fromEntries(slugs.map((slug, index) => [slug, parse(parts[index] ?? null)]));
}
