import { useSearchParams } from "react-router-dom";
import { THEMATIQUES } from "@platform/constants/editorial";
import { useFactCheckList } from "../lib/offline";
import { RowFactCard } from "../components/FactCheckCards";
import { ThemeIcon } from "../components/icons";
import { EmptyState, ErrorState, Header, Screen, Skeleton } from "../components/ui";
import { errorMessage } from "../lib/format";

/** Vérifications publiées, par thématique. */
export default function Themes() {
  const [params, setParams] = useSearchParams();
  const theme = THEMATIQUES.some((item) => item.key === params.get("t")) ? (params.get("t") as string) : "";
  const list = useFactCheckList({ thematique: theme || undefined, lang: "fr", limit: 50 }, { keepPrevious: true });
  const items = list.data?.items ?? [];

  return (
    <Screen tab="verifications" label="Par thème">
      <Header title="Par thème" back="/accueil">
        <div role="tablist" aria-label="Thématiques" className="hscroll -mx-5 mt-3.5 gap-2 px-5 pb-1">
          {[{ key: "", label: "Tous" }, ...THEMATIQUES].map((item) => {
            const on = theme === item.key;
            return (
              <button
                key={item.key || "tous"}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setParams(item.key ? { t: item.key } : {}, { replace: true })}
                className={`tap flex h-10 items-center gap-2 rounded-xl border-0 px-3.5 text-[13px] font-semibold ${on ? "bg-coal text-white" : "bg-white text-gray-700 shadow-card"}`}
              >
                {item.key && <ThemeIcon theme={item.key} size={17} className={on ? "text-white" : "text-brand"} />}
                {item.label}
              </button>
            );
          })}
        </div>
      </Header>
      <div className={`flex flex-col gap-3 px-5 pt-3 pb-7 ${list.stale ? "opacity-60" : ""}`}>
        {list.error ? (
          <ErrorState message={errorMessage(list.error)} onRetry={list.reload} />
        ) : list.loading && !list.data ? (
          [0, 1, 2].map((key) => <Skeleton key={key} className="h-[98px]" />)
        ) : items.length === 0 ? (
          <EmptyState title="Aucune vérification dans ce thème" text="Les prochaines vérifications de la rédaction apparaîtront ici." />
        ) : (
          items.map((item) => <RowFactCard key={item.slug} item={item} />)
        )}
      </div>
    </Screen>
  );
}
