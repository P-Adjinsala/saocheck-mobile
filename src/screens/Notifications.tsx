import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLatest } from "../lib/offline";
import { StampThumb } from "../components/FactCheckCards";
import { EmptyState, ErrorState, Header, Screen, Skeleton } from "../components/ui";
import { errorMessage, formatDate } from "../lib/format";
import { useLastSeen } from "../lib/store";

/*
 * Nouveautés : les dernières vérifications publiées, avec un point pour celles parues depuis la dernière visite.
 * Les notifications envoyées au téléphone (Firebase) viendront dans une phase suivante du plan.
 */
export default function Notifications() {
  const latest = useLatest(15);
  const [stored, setLastSeen] = useLastSeen();
  // Dernière visite, figée à l'ouverture : les points restent visibles pendant la visite, puis tout est marqué lu.
  // Au premier lancement, rien n'est « non lu » : seules les vérifications publiées ensuite le seront.
  const [lastSeen, setSnapshot] = useState(() => stored || new Date().toISOString());
  const unread = latest.items.filter((item) => item.publishedAt > lastSeen).length;

  useEffect(() => {
    setLastSeen(new Date().toISOString());
  }, [setLastSeen]);

  return (
    <Screen tab="accueil" label="Notifications">
      <Header
        title="Notifications"
        back="/accueil"
        right={
          unread > 0 && (
            <button type="button" onClick={() => setSnapshot(new Date().toISOString())} className="tap h-9 rounded-xl border-0 bg-white px-3.5 text-[13px] font-semibold text-brand shadow-card">
              Tout lire
            </button>
          )
        }
      />
      <div className="flex flex-col gap-3 px-5 pt-3 pb-7">
        <p className="text-[13px] font-medium text-muted">{unread > 0 ? `${unread} ${unread > 1 ? "nouveautés non lues" : "nouveauté non lue"}` : "Vous êtes à jour"}</p>
        {latest.error ? (
          <ErrorState message={errorMessage(latest.error)} onRetry={latest.reload} />
        ) : latest.loading && latest.items.length === 0 ? (
          <Skeleton className="h-72" />
        ) : latest.items.length === 0 ? (
          <EmptyState title="Aucune nouveauté" />
        ) : (
          <div className="flex flex-col gap-1">
            {latest.items.map((item) => {
              const isNew = item.publishedAt > lastSeen;
              return (
                <Link key={item.slug} to={`/verifications/${encodeURIComponent(item.slug)}`} className={`tap flex items-center gap-3.5 rounded-[18px] px-2 py-2.5 ${isNew ? "bg-white shadow-card" : ""}`}>
                  <StampThumb verdict={item.verdict} size={50} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13.5px] font-semibold">Nouvelle vérification</span>
                      <span className="flex-none text-[11px] text-muted">{formatDate(item.publishedAt)}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-[18px] text-muted">{item.title}</span>
                  </span>
                  {isNew && <span aria-label="Non lue" className="h-2.5 w-2.5 flex-none rounded-full bg-brand" />}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Screen>
  );
}
