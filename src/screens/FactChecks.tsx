import { useState } from "react";
import { useVerdictCounts } from "@platform/services/factChecks";
import { useFactCheckList } from "../lib/offline";
import { RowFactCard } from "../components/FactCheckCards";
import { CloseIcon, PlusIcon, SearchIcon, SlidersIcon } from "../components/icons";
import { DarkHeader, EmptyState, ErrorState, Fab, headerIconClass, OfflineNote, Screen, SectionLabel, Skeleton } from "../components/ui";
import { errorMessage } from "../lib/format";
import { verdictOf } from "../lib/verdicts";
import { Link } from "react-router-dom";

const FILTERS = ["", "faux", "trompeur", "hors-contexte", "non-prouve", "exagere", "vrai"];
const PAGE = 20;

/** Vérifications publiées, filtrées par verdict, avec recherche. */
export default function FactChecks() {
  const [verdict, setVerdict] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const counts = useVerdictCounts();
  const list = useFactCheckList({ verdict: verdict || undefined, q: query.trim() || undefined, lang: "fr", limit }, { keepPrevious: true });
  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const all = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <Screen
      tab="verifications"
      label="Vérifications publiées"
      fab={
        <Fab to="/verifier" label="Vérifier une information">
          <PlusIcon size={24} stroke={2.4} />
        </Fab>
      }
    >
      <DarkHeader
        title="Vérifications"
        subtitle="Publiées par la rédaction"
        left={
          <Link to="/themes" aria-label="Par thème" className={headerIconClass}>
            <SlidersIcon size={21} stroke={1.9} />
          </Link>
        }
        right={
          <button
            type="button"
            aria-label={searchOpen ? "Fermer la recherche" : "Rechercher"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen(!searchOpen);
              if (searchOpen) setQuery("");
            }}
            className={headerIconClass}
          >
            {searchOpen ? <CloseIcon size={20} /> : <SearchIcon size={21} stroke={1.9} />}
          </button>
        }
      >
        {searchOpen && (
          <label className="anim-rise mb-3 flex h-12 items-center gap-2.5 rounded-2xl bg-white px-3.5 text-muted">
            <SearchIcon size={18} />
            <input
              autoFocus
              type="search"
              aria-label="Rechercher une vérification"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE);
              }}
              placeholder="Rechercher : vidéo, Togo, santé…"
              className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none"
            />
          </label>
        )}
        <div role="tablist" aria-label="Filtrer par verdict" className="segmented scrolling">
          {FILTERS.filter((key) => !key || counts[key]).map((key) => {
            const on = verdict === key;
            const v = key ? verdictOf(key) : null;
            // Chaque verdict garde sa couleur : pastille et compteur ; fond de sa couleur quand il est choisi.
            return (
              <button
                key={key || "toutes"}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setVerdict(key);
                  setLimit(PAGE);
                }}
                style={on && v ? { background: v.ink, boxShadow: `0 6px 16px ${v.ink}66` } : undefined}
              >
                {v && !on && <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full" style={{ background: v.glow }} />}
                {v ? v.label : "Toutes"}
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10.5px] font-semibold"
                  style={on ? { background: "#fff", color: v ? v.ink : "#AF101A" } : v ? { background: `${v.glow}33`, color: v.glow } : { background: "rgba(255,255,255,.1)", color: "rgba(255,255,255,.8)" }}
                >
                  {key ? counts[key] : all || "·"}
                </span>
              </button>
            );
          })}
        </div>
      </DarkHeader>

      <div className="flex flex-col gap-3 px-5 pt-1 pb-24">
        <OfflineNote savedAt={list.savedAt} />
        {list.error ? (
          <ErrorState message={errorMessage(list.error)} onRetry={list.reload} />
        ) : list.loading && !list.data ? (
          [0, 1, 2, 3].map((key) => <Skeleton key={key} className="h-16" />)
        ) : items.length === 0 ? (
          <EmptyState title="Aucune vérification trouvée" text="Essayez un autre mot, ou envoyez l'information à la rédaction.">
            <Link to="/verifier" className="btn btn-dark h-11 text-sm">
              Vérifier une info
            </Link>
          </EmptyState>
        ) : (
          <>
            <SectionLabel>
              {total} {total > 1 ? "vérifications publiées" : "vérification publiée"}
            </SectionLabel>
            <div className={`flex flex-col gap-3 ${list.stale ? "opacity-60" : ""}`}>
              {items.map((item) => (
                <RowFactCard key={item.slug} item={item} />
              ))}
            </div>
            {items.length < total && (
              <button type="button" onClick={() => setLimit(Math.min(limit + PAGE, 100))} disabled={limit >= 100} className="btn btn-soft mt-3 h-12 text-sm">
                Voir plus
              </button>
            )}
          </>
        )}
      </div>
    </Screen>
  );
}
