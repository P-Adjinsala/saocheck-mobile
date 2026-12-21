import { useCallback, useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Header, Screen, SectionLabel } from "../components/ui";
import { useToast } from "../components/Toast";
import { copyText } from "../lib/share";

/*
 * Diagnostic de connexion : montre en clair pourquoi l'application n'atteint pas l'API
 * (adresse utilisée, couche réseau, réponse ou erreur exacte de chaque appel). Aucune donnée personnelle.
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "");
const TIMEOUT = 90_000; // l'API gratuite de Render peut mettre près d'une minute à se réveiller

type Check = { label: string; url: string; method?: "GET" | "POST"; expect: string };

const CHECKS: Check[] = [
  { label: "Internet (Google)", url: "https://www.gstatic.com/generate_204", expect: "204" },
  { label: "API : état", url: `${API_BASE}/health`, expect: "200" },
  { label: "API : vérifications", url: `${API_BASE}/public/fact-checks?limit=1`, expect: "200" },
  { label: "API : connexion (envoi)", url: `${API_BASE}/auth/login`, method: "POST", expect: "422" },
];

type Result = { state: "wait" | "ok" | "ko"; text: string };

function nativeHttp(): string {
  const bridge = (window as unknown as { CapacitorHttpAndroidInterface?: { isEnabled?: () => boolean } }).CapacitorHttpAndroidInterface;
  if (!Capacitor.isNativePlatform()) return "navigateur";
  if (!bridge?.isEnabled) return "inconnue";
  try {
    return bridge.isEnabled() ? "Android (CapacitorHttp)" : "navigateur intégré";
  } catch {
    return "inconnue";
  }
}

async function run(check: Check): Promise<Result> {
  const started = performance.now();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetch(check.url, {
      method: check.method ?? "GET",
      headers: check.method === "POST" ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
      body: check.method === "POST" ? "{}" : undefined,
      signal: check.method === "POST" ? undefined : controller.signal,
    });
    const ms = Math.round(performance.now() - started);
    const body = (await response.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 90);
    const ok = String(response.status) === check.expect || (check.expect === "200" && response.ok);
    return { state: ok ? "ok" : "ko", text: `HTTP ${response.status} · ${ms} ms${body ? ` · ${body}` : ""}` };
  } catch (error) {
    const ms = Math.round(performance.now() - started);
    const err = error as { name?: string; message?: string };
    const why = err?.name === "AbortError" ? `pas de réponse après ${TIMEOUT / 1000} s` : `${err?.name ?? "Erreur"} : ${err?.message || String(error)}`;
    return { state: "ko", text: `${why} · ${ms} ms` };
  } finally {
    window.clearTimeout(timer);
  }
}

export default function Diagnostic() {
  const toast = useToast();
  const [results, setResults] = useState<Result[]>([]);
  const [running, setRunning] = useState(false);

  const start = useCallback(async () => {
    setRunning(true);
    setResults(CHECKS.map(() => ({ state: "wait", text: "En cours…" })));
    // Un appel après l'autre : le premier réveille l'API si elle dort.
    for (let i = 0; i < CHECKS.length; i++) {
      const result = await run(CHECKS[i]);
      setResults((current) => current.map((r, j) => (j === i ? result : r)));
    }
    setRunning(false);
  }, []);

  useEffect(() => {
    void start();
  }, [start]);

  const info: [string, string][] = [
    ["Version", __APP_VERSION__],
    ["Plateforme", Capacitor.getPlatform()],
    ["Couche réseau", nativeHttp()],
    ["Adresse de l'API", API_BASE],
    ["Réseau du téléphone", navigator.onLine ? "connecté" : "hors ligne"],
  ];

  const report = [
    "Diagnostic SaoCheck",
    ...info.map(([k, v]) => `${k} : ${v}`),
    ...CHECKS.map((c, i) => `${c.label} (attendu ${c.expect}) : ${results[i]?.text ?? "-"}`),
  ].join("\n");

  return (
    <Screen label="Diagnostic de connexion">
      <Header title="Diagnostic" back="/profil" />
      <div className="flex flex-col gap-3 px-5 pt-2 pb-28">
        <SectionLabel>Application</SectionLabel>
        <div className="card divide-y divide-[#ECEDF0] px-4">
          {info.map(([k, v]) => (
            <div key={k} className="flex items-start justify-between gap-3 py-2.5 text-[13px]">
              <span className="text-muted">{k}</span>
              <span className="min-w-0 text-right font-medium break-all">{v}</span>
            </div>
          ))}
        </div>

        <SectionLabel>Appels au serveur</SectionLabel>
        <div className="card divide-y divide-[#ECEDF0] px-4">
          {CHECKS.map((c, i) => {
            const r = results[i];
            const dot = r?.state === "ok" ? "bg-[#1E7A3E]" : r?.state === "ko" ? "bg-brand" : "bg-[#C9CBD1] animate-pulse";
            return (
              <div key={c.label} className="py-2.5">
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 flex-none rounded-full ${dot}`} />
                  {c.label}
                  <span className="ml-auto text-[11px] font-normal text-muted">attendu {c.expect}</span>
                </div>
                <p className="mt-1 pl-[18px] text-[12px] leading-5 break-all text-muted">{r?.text ?? "—"}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-1 grid grid-cols-2 gap-3">
          <button type="button" disabled={running} onClick={() => void start()} className="btn btn-dark h-12 text-sm">
            {running ? "Test en cours…" : "Relancer"}
          </button>
          <button
            type="button"
            disabled={running}
            onClick={async () => toast((await copyText(report)) ? "Rapport copié" : "Copie impossible")}
            className="btn btn-soft h-12 text-sm text-brand"
          >
            Copier le rapport
          </button>
        </div>
        <p className="text-center text-[12px] leading-5 text-muted">Le premier appel peut prendre une minute si le serveur était en veille.</p>
      </div>
    </Screen>
  );
}
