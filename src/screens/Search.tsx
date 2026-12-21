import { useEffect, useState } from "react";
import { useFactCheckList } from "../lib/offline";
import { RowFactCard } from "../components/FactCheckCards";
import { CloseIcon, SearchIcon } from "../components/icons";
import { BackButton, EmptyState, ErrorState, Screen, Skeleton } from "../components/ui";
import { errorMessage } from "../lib/format";

const SUGGESTIONS = ["cryptomonnaie", "vidéo", "santé", "Togo", "drone"];

/** Recherche dans les vérifications publiées (titre, affirmation et texte). */
export default function Search() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);
  const list = useFactCheckList({ q: debounced, lang: "fr", limit: 30 }, { enabled: debounced.length >= 2, keepPrevious: true });
  const items = list.data?.items ?? [];

  return (
    <Screen tab="verifications" label="Rechercher">
      <header className="light-header">
        <div className="flex items-center gap-2.5">
          <BackButton plain />
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border-[1.5px] border-brand bg-white px-3.5 text-muted">
            <SearchIcon size={19} />
            <input
              autoFocus
              type="search"
              aria-label="Rechercher une vérification"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une vérification…"
              className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none"
            />
            {query && (
              <button type="button" aria-label="Effacer" onClick={() => setQuery("")} className="flex h-7 w-7 items-center justify-center rounded-full border-0 bg-page text-ink">
                <CloseIcon size={15} />
              </button>
            )}
          </label>
        </div>
      </header>
      <div className="flex flex-col gap-3 px-5 pt-3 pb-7">
        {debounced.length < 2 ? (
          <>
            <p className="text-[13px] font-semibold text-muted">Recherches fréquentes</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((word) => (
                <button key={word} type="button" onClick={() => setQuery(word)} className="tap h-9 rounded-xl border-0 bg-white px-3.5 text-[13px] font-medium text-gray-700 shadow-card">
                  {word}
                </button>
              ))}
            </div>
          </>
        ) : list.error ? (
          <ErrorState message={errorMessage(list.error)} onRetry={list.reload} />
        ) : list.loading && !list.data ? (
          [0, 1].map((key) => <Skeleton key={key} className="h-[98px]" />)
        ) : items.length === 0 ? (
          <EmptyState title={`Aucun résultat pour « ${debounced} »`} text="Essayez un autre mot, ou vérifiez le message reçu depuis l'onglet « Vérifier »." />
        ) : (
          <>
            <p className="text-[12.5px] text-muted">
              {list.data?.total} résultat{(list.data?.total ?? 0) > 1 ? "s" : ""}
            </p>
            {items.map((item) => (
              <RowFactCard key={item.slug} item={item} />
            ))}
          </>
        )}
      </div>
    </Screen>
  );
}
