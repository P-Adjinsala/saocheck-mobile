import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import mark from "../assets/mark.png";
import { useToast } from "../components/Toast";
import { ActionBar, BackButton, EmptyState, ErrorState, OfflineNote, Skeleton } from "../components/ui";
import { BookmarkIcon, ChatIcon, LinkIcon, ShareIcon } from "../components/icons";
import { factCheckLink, mediaUrl } from "../lib/env";
import { errorMessage, formatDate } from "../lib/format";
import { copyText, shareLink, whatsappUrl } from "../lib/share";
import { useFactCheckOffline } from "../lib/offline";
import { usePreferences, useSaved } from "../lib/store";
import { thematiqueLabel, verdictOf } from "../lib/verdicts";

const PLATFORM_NAMES: Record<string, string> = { facebook: "Facebook", whatsapp: "WhatsApp", tiktok: "TikTok", x: "X", instagram: "Instagram", youtube: "YouTube" };

/** Une vérification publiée, complète : ce qui circule, la démarche, la conclusion et les sources. */
export default function FactCheckDetail() {
  const { slug } = useParams();
  const { factCheck: fc, notFound, error, loading, reload, savedAt } = useFactCheckOffline(slug);
  const saved = useSaved();
  const [prefs] = usePreferences();
  const toast = useToast();
  const [feedback, setFeedback] = useState<string | null>(null);

  if (notFound) {
    return (
      <div className="flex flex-1 flex-col px-5" style={{ paddingTop: "var(--top)" }}>
        <BackButton to="/verifications" />
        <div className="mt-6">
          <EmptyState title="Vérification introuvable" text="Elle n'existe pas ou n'est plus publiée." />
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-1 flex-col px-5" style={{ paddingTop: "var(--top)" }}>
        <BackButton to="/verifications" />
        <div className="mt-6">
          <ErrorState message={errorMessage(error)} onRetry={reload} />
        </div>
      </div>
    );
  }
  if (loading || !fc) {
    return (
      <div className="flex flex-1 flex-col gap-4 px-5" style={{ paddingTop: "var(--top)" }} aria-busy="true">
        <BackButton to="/verifications" />
        <Skeleton className="h-56" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  const v = verdictOf(fc.verdict);
  const link = factCheckLink(fc.slug);
  const isSaved = saved.isSaved(fc.slug);
  // « Économiser les données » : pas de photo de couverture, le tampon suffit.
  const cover = prefs.dataSaver ? undefined : mediaUrl(fc.image);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  async function share() {
    const result = await shareLink(fc!.title, link);
    if (result === "copied") toast("Lien copié");
  }

  return (
    <>
      {/* Boutons fixes au-dessus de l'image. */}
      <div className="pointer-events-none absolute inset-x-5 z-30 flex justify-between" style={{ top: "var(--top)" }}>
        <span className="pointer-events-auto [&>button]:bg-white/95 [&>button]:shadow-[0_2px_10px_rgba(17,24,39,0.14)]">
          <BackButton />
        </span>
        <span className="pointer-events-auto flex gap-2">
          <button
            type="button"
            aria-label={isSaved ? "Retirer des enregistrements" : "Enregistrer"}
            aria-pressed={isSaved}
            onClick={() => {
              saved.toggle({ slug: fc.slug, title: fc.title, verdict: fc.verdict, thematique: fc.thematique, publishedAt: fc.publishedAt });
              toast(isSaved ? "Retirée de vos enregistrements" : "Vérification enregistrée");
            }}
            className={`tap flex h-11 w-11 items-center justify-center rounded-full border-0 bg-white/95 shadow-[0_2px_10px_rgba(17,24,39,0.14)] ${isSaved ? "text-brand" : "text-ink"}`}
          >
            <BookmarkIcon size={19} filled={isSaved} />
          </button>
          <button type="button" aria-label="Partager" onClick={share} className="tap flex h-11 w-11 items-center justify-center rounded-full border-0 bg-white/95 text-ink shadow-[0_2px_10px_rgba(17,24,39,0.14)]">
            <ShareIcon size={19} />
          </button>
        </span>
      </div>

      <main className="screen-scroll" aria-label={fc.title}>
        <div className="relative flex h-[290px] items-center justify-center overflow-hidden" style={{ background: v.tint }}>
          {cover && (
            <>
              <img src={cover} alt={fc.imageAlt ?? ""} className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gray-900/25" />
            </>
          )}
          {v.stamp && <img src={v.stamp} alt={`Verdict : ${v.label}`} className="anim-pop relative mt-6 h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.25)]" />}
        </div>

        <article className="relative -mt-7 flex flex-col gap-4 rounded-t-[28px] bg-white px-5 pt-[22px] pb-10">
          <OfflineNote savedAt={savedAt} />
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-xl px-3 py-1 text-xs font-semibold" style={{ background: v.tint, color: v.ink }}>
              {v.label}
            </span>
            {[fc.thematique, ...(fc.secondaryThematiques ?? [])].filter(Boolean).map((key) => (
              <span key={key} className="rounded-xl bg-page px-3 py-1 text-xs font-medium text-gray-600">
                {thematiqueLabel(key)}
              </span>
            ))}
          </div>
          <h1 className="text-[21px] leading-7 font-semibold">{fc.title}</h1>

          <div className="flex items-center gap-3 rounded-[20px] bg-[#F7F7F8] p-3">
            <span className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full bg-white shadow-card">
              <img src={mark} alt="" className="h-8 w-8 object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Rédaction SaoCheck</span>
              <span className="mt-0.5 block text-xs text-muted">
                Publié le {formatDate(fc.publishedAt)}
                {fc.updatedAt && fc.updatedAt.slice(0, 10) !== fc.publishedAt.slice(0, 10) ? ` · mis à jour le ${formatDate(fc.updatedAt)}` : ""}
              </span>
            </span>
            <a href={whatsappUrl(fc.title, link)} target="_blank" rel="noopener noreferrer" aria-label="Partager sur WhatsApp" className="tap flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#E6F2EA] text-[#1E7A3E]">
              <ChatIcon size={19} stroke={1.9} />
            </a>
            <button
              type="button"
              aria-label="Copier le lien"
              onClick={async () => toast((await copyText(link)) ? "Lien copié" : "Copie impossible")}
              className="tap flex h-10 w-10 flex-none items-center justify-center rounded-xl border-0 bg-brand-soft text-brand"
            >
              <LinkIcon size={18} />
            </button>
          </div>

          <nav aria-label="Sections" className="grid grid-cols-3 gap-2">
            {[
              ["ce-qui-circule", "Ce qui circule"],
              ["verification", "Vérification"],
              ["sources", "Sources"],
            ].map(([id, label]) => (
              <button key={id} type="button" onClick={() => scrollTo(id)} className="tap rounded-[14px] border-0 bg-page px-1.5 py-2.5 text-xs font-semibold">
                {label}
              </button>
            ))}
          </nav>

          {fc.excerpt && <p className="text-[15px] leading-[23px] font-medium">{fc.excerpt}</p>}

          <section id="ce-qui-circule" className="scroll-mt-24">
            <h2 className="text-base font-semibold">Ce qui circule</h2>
            <blockquote className="mt-2.5 rounded-2xl bg-page px-3.5 py-3 text-sm leading-[21px] text-gray-700">
              « {fc.claim} »
              {fc.originalPost && (
                <span className="mt-2 block text-xs text-muted">
                  {[PLATFORM_NAMES[fc.originalPost.platform] ?? fc.originalPost.platform, fc.originalPost.author, formatDate(fc.originalPost.publishedAt)].filter(Boolean).join(" · ")}
                </span>
              )}
            </blockquote>
            {fc.context && <div className="rich mt-3 text-sm" dangerouslySetInnerHTML={{ __html: fc.context }} />}
          </section>

          {fc.process.length > 0 && (
            <section id="verification" className="scroll-mt-24">
              <h2 className="text-base font-semibold">Notre vérification</h2>
              <ol className="rich mt-2.5 text-sm">
                {fc.process.map((step, index) => (
                  <li key={index} className="mb-2" dangerouslySetInnerHTML={{ __html: step }} />
                ))}
              </ol>
            </section>
          )}

          <div className="rounded-[18px] px-4 py-3.5" style={{ background: v.tint }}>
            <p className="text-[13px] font-semibold" style={{ color: v.ink }}>
              Conclusion
            </p>
            <div className="rich mt-1.5 text-sm" dangerouslySetInnerHTML={{ __html: fc.conclusion }} />
          </div>

          {fc.sources.length > 0 && (
            <section id="sources" className="scroll-mt-24">
              <h2 className="mb-1 text-base font-semibold">Sources</h2>
              {fc.sources.map((source, index) =>
                source.url ? (
                  <a key={index} href={source.url} target="_blank" rel="noopener noreferrer" className="tap flex gap-2.5 border-t border-[#F0F0F2] py-3 text-[13px] leading-[19px]">
                    <LinkIcon size={16} className="mt-0.5 flex-none text-brand" />
                    <span>{source.label}</span>
                  </a>
                ) : (
                  <p key={index} className="border-t border-[#F0F0F2] py-3 text-[13px] leading-[19px]">
                    {source.label}
                  </p>
                ),
              )}
            </section>
          )}

          {fc.corrections && fc.corrections.length > 0 && (
            <section className="rounded-[18px] bg-page px-4 py-3.5">
              <h2 className="text-[13.5px] font-semibold">Corrections et mises à jour</h2>
              {fc.corrections.map((correction, index) => (
                <p key={index} className="mt-2 text-[13px] leading-5 text-gray-700">
                  <b>{formatDate(correction.date)}</b> — {correction.text}
                </p>
              ))}
            </section>
          )}

          <div className="rounded-[18px] bg-page px-4 py-3.5">
            <p className="text-[13.5px] font-semibold">{feedback ? "Merci pour votre retour !" : "Cette vérification vous a-t-elle aidé ?"}</p>
            {!feedback && (
              <div className="mt-2.5 flex gap-2">
                {["Oui", "Non"].map((label) => (
                  <button key={label} type="button" onClick={() => setFeedback(label)} className="tap h-[42px] flex-1 rounded-xl border-0 bg-white text-[13.5px] font-semibold">
                    {label}
                  </button>
                ))}
              </div>
            )}
            <Link to={`/contact?motif=correction&ref=${encodeURIComponent(fc.slug)}`} className="mt-2.5 inline-block text-[12.5px] font-medium text-brand">
              Signaler une erreur dans cette vérification
            </Link>
          </div>
        </article>
      </main>

      <ActionBar small="Verdict de la rédaction" big={v.label} color={v.ink}>
        <button type="button" onClick={share} className="btn btn-dark flex-1">
          <ShareIcon size={19} /> Partager
        </button>
      </ActionBar>
    </>
  );
}
