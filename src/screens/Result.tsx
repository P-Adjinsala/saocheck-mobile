import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { RowFactCard } from "../components/FactCheckCards";
import SubmitSheet from "../components/SubmitSheet";
import { useToast } from "../components/Toast";
import { ArrowRightIcon, CheckIcon, PlusIcon, SearchIcon, SendIcon, ShareIcon } from "../components/icons";
import { ErrorState, Header, OfflineNote, Screen, Skeleton, Spinner } from "../components/ui";
import { factCheckLink } from "../lib/env";
import { errorMessage, formatDate } from "../lib/format";
import { rank } from "../lib/match";
import { getPending } from "../lib/pending";
import { usePublished } from "../lib/published";
import { shareLink } from "../lib/share";
import { thematiqueLabel, verdictOf } from "../lib/verdicts";

/** Résultat de la vérification : vérifications publiées proches, ou envoi à la rédaction. */
export default function Result() {
  const pending = getPending();
  const published = usePublished();
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [sent, setSent] = useState(false);
  const [attach, setAttach] = useState(true);
  const matches = useMemo(() => (pending && published.data ? rank(pending.query, published.data.data) : []), [pending, published.data]);

  if (!pending) return <Navigate to="/verifier" replace />;

  const header = <Header title="Résultat" back="/verifier" />;

  if (published.loading || (!published.data && !published.error)) {
    return (
      <Screen tab="verifier">
        {header}
        <div className="flex flex-col gap-3.5 px-5 pt-4" aria-busy="true">
          <p className="flex items-center gap-2.5 text-sm text-muted">
            <Spinner className="text-brand" /> Recherche parmi les vérifications publiées…
          </p>
          <Skeleton className="h-64" />
          <Skeleton className="h-28" />
        </div>
      </Screen>
    );
  }

  if (published.error) {
    return (
      <Screen tab="verifier">
        {header}
        <div className="px-5 pt-4">
          <ErrorState message={errorMessage(published.error)} onRetry={published.reload} />
        </div>
      </Screen>
    );
  }

  const best = matches[0];
  if (best) {
    const v = verdictOf(best.item.verdict);
    const link = factCheckLink(best.item.slug);
    return (
      <>
        <Screen
          tab="verifier"
          footer={
            <div className="flex flex-none gap-3 bg-page px-5 pt-2 pb-3">
              <button
                type="button"
                className="btn btn-dark flex-1"
                onClick={async () => {
                  const result = await shareLink(best.item.title, link);
                  if (result === "copied") toast("Lien copié");
                }}
              >
                <ShareIcon size={19} /> Partager la réponse
              </button>
            </div>
          }
        >
          {header}
          <div className="flex flex-col gap-3.5 px-5 pt-4 pb-6">
            <OfflineNote savedAt={published.data?.savedAt ?? null} />
            <p className="anim-fade flex items-center gap-3 rounded-[18px] bg-[#E6F2EA] px-3.5 py-3 text-[13.5px] leading-5 text-[#1E5B33]">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#1E7A3E] text-white">
                <CheckIcon size={16} stroke={2.6} />
              </span>
              SaoCheck a déjà vérifié une information proche de votre message.
            </p>
            <Link to={`/verifications/${encodeURIComponent(best.item.slug)}`} className="card tap anim-rise block overflow-hidden">
              <span className="flex h-40 items-center justify-center" style={{ background: v.tint }}>
                {v.stamp && <img src={v.stamp} alt={`Verdict : ${v.label}`} className="anim-pop h-32 w-auto" />}
              </span>
              <span className="block p-4">
                <span className="flex flex-wrap gap-1.5">
                  <span className="rounded-xl px-2.5 py-1 text-xs font-semibold" style={{ background: v.tint, color: v.ink }}>
                    {v.label}
                  </span>
                  <span className="rounded-xl bg-page px-2.5 py-1 text-xs font-medium text-gray-600">{thematiqueLabel(best.item.thematique)}</span>
                  <span className="rounded-xl bg-page px-2.5 py-1 text-xs font-medium text-gray-600">{formatDate(best.item.publishedAt)}</span>
                </span>
                <span className="mt-2.5 block text-[17px] leading-6 font-semibold">{best.item.title}</span>
                {best.item.excerpt && <span className="mt-2 block text-sm leading-[21px] text-gray-700">{best.item.excerpt}</span>}
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand">
                  Lire la vérification complète <ArrowRightIcon size={16} />
                </span>
              </span>
            </Link>
            {matches.length > 1 && (
              <>
                <h2 className="mt-1 text-[15px] font-semibold">Autres vérifications proches</h2>
                {matches.slice(1).map((match) => (
                  <RowFactCard key={match.item.slug} item={match.item} />
                ))}
              </>
            )}
            <div className="card p-4">
              <p className="text-[13.5px] font-semibold">Ce n'est pas la même information ?</p>
              <p className="mt-1 text-[13px] leading-5 text-muted">Envoyez-la à la rédaction : elle décidera si elle la vérifie.</p>
              <button type="button" onClick={() => setSheet(true)} className="btn btn-soft mt-3 h-11 w-full text-sm">
                <SendIcon size={17} /> Envoyer à la rédaction
              </button>
            </div>
          </div>
        </Screen>
        <SubmitSheet open={sheet} onClose={() => setSheet(false)} onSent={() => { setSheet(false); toast("Envoyé à la rédaction"); }} text={pending.text} url={pending.url} capture={pending.capture} />
      </>
    );
  }

  return (
    <>
      <Screen
        tab="verifier"
        footer={
          !sent && (
            <div className="flex-none bg-page px-5 pt-2 pb-3">
              <button type="button" onClick={() => setSheet(true)} className="btn btn-dark w-full">
                <SendIcon size={19} /> Envoyer à la rédaction
              </button>
              <p className="mt-2 text-center text-xs text-muted">La rédaction choisit les informations qu'elle vérifie.</p>
            </div>
          )
        }
      >
        {header}
        {sent ? (
          <div className="anim-rise flex flex-col items-center px-8 pt-16 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F2EA] text-[#1E7A3E]">
              <CheckIcon size={36} stroke={2.4} />
            </span>
            <h2 className="mt-5 text-xl font-semibold">Merci, c'est envoyé</h2>
            <p className="mt-2 text-sm leading-[21px] text-gray-600">La rédaction a reçu votre message. Si elle publie une vérification, vous la retrouverez dans l'application.</p>
            <Link to="/signalements" className="btn btn-dark mt-7 w-full">
              Suivre mon signalement
            </Link>
            <Link to="/accueil" className="mt-4 text-sm font-semibold text-brand">
              Retour à l'accueil
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5 px-5 pt-4 pb-6">
            <div className="anim-rise flex flex-col items-center px-2 pt-2 text-center">
              <span className="flex h-[92px] w-[92px] items-center justify-center rounded-[28px] bg-white text-ink shadow-card">
                <SearchIcon size={40} stroke={1.6} />
              </span>
              <h2 className="mt-5 text-xl leading-[26px] font-semibold">Aucune vérification publiée ne correspond</h2>
              <p className="mt-2 text-sm leading-[21px] text-gray-600">
                Cela ne veut pas dire que l'information est vraie. SaoCheck ne l'a simplement pas encore vérifiée.
              </p>
            </div>
            <div className="card p-4">
              <p className="text-[13.5px] font-semibold">En attendant, quelques réflexes</p>
              <ul className="mt-2 list-disc pl-5 text-[13px] leading-6 text-gray-700">
                <li>Cherchez la même information chez un média connu.</li>
                <li>Vérifiez la date et le lieu des images.</li>
                <li>Ne partagez pas tant que vous avez un doute.</li>
              </ul>
            </div>
            {pending.capture && (
              <button type="button" onClick={() => setAttach(!attach)} aria-pressed={attach} className="card tap flex items-center justify-between p-4 text-left">
                <span>
                  <span className="block text-sm font-semibold">Joindre la capture</span>
                  <span className="block text-xs text-muted">Facultatif, aide la rédaction</span>
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${attach ? "bg-[#1E7A3E] text-white" : "bg-page text-ink"}`}>
                  {attach ? <CheckIcon size={18} stroke={2.4} /> : <PlusIcon size={18} />}
                </span>
              </button>
            )}
          </div>
        )}
      </Screen>
      <SubmitSheet
        open={sheet}
        onClose={() => setSheet(false)}
        onSent={() => {
          setSheet(false);
          setSent(true);
        }}
        text={pending.text}
        url={pending.url}
        capture={attach ? pending.capture : null}
      />
    </>
  );
}
