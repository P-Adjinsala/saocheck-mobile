import { useState } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "../../components/Toast";
import { FileIcon, SparkIcon } from "../../components/icons";
import { EmptyState, ErrorState, Header, Screen, Skeleton } from "../../components/ui";
import { errorMessage, formatDate } from "../../lib/format";
import { STATUS_LABELS, updateInvestigation, useClaim, useInvestigation } from "../../lib/team";
import { verdictOf } from "../../lib/verdicts";

const percent = (value: number) => `${Math.round(value * 100)} %`;

/** Fiche d'une investigation : affirmation, propositions de l'IA, vérifications proches, statut. */
export default function Investigation() {
  const { id } = useParams();
  const query = useInvestigation(id);
  const item = query.data;
  const claim = useClaim(item?.claim_id);
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function setStatus(status: "open" | "in_review" | "closed") {
    if (!item || item.status === status) return;
    setBusy(true);
    try {
      await updateInvestigation(item.id, { status });
      toast(`Investigation : ${STATUS_LABELS[status].toLowerCase()}`);
    } catch (err) {
      toast(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const analysis = item?.analysis;
  const suggestions = [
    ["Type de manipulation proposé", analysis?.manipulation],
    ["Thématique proposée", analysis?.thematique],
  ] as const;

  return (
    <Screen tab="verifier" label="Investigation">
      <Header title="Investigation" back="/equipe/investigations" right={item && <span className="rounded-xl bg-coal px-3 py-1.5 text-xs font-semibold text-white">{STATUS_LABELS[item.status]}</span>} />
      <div className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
        {query.error ? (
          <ErrorState message={errorMessage(query.error)} onRetry={query.reload} />
        ) : !item ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-48" />
          </>
        ) : (
          <>
            <div className="card p-4">
              <p className="text-xs font-semibold text-muted">
                {item.reference} · ouverte le {formatDate(item.created_at)}
              </p>
              <h2 className="mt-1.5 text-base leading-[22px] font-semibold">{item.title}</h2>
              {claim.data && (
                <blockquote className="mt-2.5 rounded-2xl bg-page px-3.5 py-3 text-[13.5px] leading-5 text-gray-700">
                  « {claim.data.claim_text} »
                  <span className="mt-1.5 block text-xs text-muted">{[claim.data.platform, claim.data.reference, formatDate(claim.data.created_at)].filter(Boolean).join(" · ")}</span>
                </blockquote>
              )}
            </div>

            <div className="card p-4">
              <p className="flex items-center gap-2 text-[13.5px] font-semibold">
                <SparkIcon size={16} className="text-brand" /> Suggestions de l'IA
              </p>
              {!analysis ? (
                <p className="mt-2 text-[13px] text-muted">Pas encore d'analyse automatique pour cette affirmation.</p>
              ) : (
                <>
                  {suggestions.map(([label, prediction]) =>
                    prediction ? (
                      <div key={label} className="mt-2.5 rounded-[14px] bg-page px-3 py-2.5">
                        <span className="block text-[11.5px] text-muted">{label}</span>
                        <span className="mt-0.5 flex items-baseline justify-between gap-2">
                          <span className="text-[13.5px] font-semibold">{prediction.label}</span>
                          <span className="flex-none text-xs text-muted">
                            {percent(prediction.probability)}
                            {prediction.reliable ? "" : " · peu fiable"}
                          </span>
                        </span>
                      </div>
                    ) : null,
                  )}
                  {analysis.matches.length > 0 && (
                    <>
                      <p className="mt-3.5 text-[13px] font-semibold">Vérifications et affirmations proches</p>
                      {analysis.matches.slice(0, 5).map((match) => {
                        const v = verdictOf(match.verdict);
                        return (
                          <div key={`${match.type}-${match.id}`} className="mt-2 flex items-center gap-3 rounded-[14px] border border-[#F0F0F2] p-2.5">
                            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl" style={{ background: v.tint }}>
                              {v.stamp ? <img src={v.stamp} alt={match.verdict_label ?? ""} className="h-9 w-auto" /> : <FileIcon size={18} />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="line-clamp-2 block text-[13px] leading-[18px] font-semibold">{match.title}</span>
                              <span className="block text-[11.5px] text-muted">
                                {match.level === "strong" ? "Très proche" : "Sujet proche"} · {percent(match.similarity)}
                                {match.verdict_label ? ` · ${match.verdict_label}` : ""}
                              </span>
                            </span>
                          </div>
                        );
                      })}
                    </>
                  )}
                  {!analysis.manipulation && !analysis.thematique && analysis.matches.length === 0 && (
                    <p className="mt-2 text-[13px] text-muted">Aucune proposition : rien de proche dans les vérifications et affirmations connues.</p>
                  )}
                  <p className="mt-3 text-xs text-muted">L'IA propose, la rédaction décide : elle ne donne jamais de verdict.</p>
                </>
              )}
            </div>

            {item.files.length > 0 && (
              <div className="card p-4">
                <p className="text-[13.5px] font-semibold">Pièces jointes</p>
                {item.files.map((file) => (
                  <p key={file.id} className="mt-2 flex items-center gap-2 text-[13px] text-gray-700">
                    <FileIcon size={16} className="flex-none text-muted" /> {file.original_name}
                  </p>
                ))}
                <p className="mt-2 text-xs text-muted">Ouvrez les fichiers depuis le tableau de bord.</p>
              </div>
            )}

            {item.decision && (
              <div className="card p-4">
                <p className="text-[13.5px] font-semibold">Décision</p>
                <p className="mt-1.5 text-[13px] leading-5 whitespace-pre-line text-gray-700">{item.decision}</p>
              </div>
            )}

            <div className="card p-4">
              <p className="text-[13.5px] font-semibold">Statut</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(["open", "in_review", "closed"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={busy}
                    aria-pressed={item.status === status}
                    onClick={() => setStatus(status)}
                    className={`tap h-10 rounded-xl border-0 text-[12.5px] font-semibold ${item.status === status ? "bg-coal text-white" : "bg-page text-gray-700"}`}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {query.data === undefined && !query.error && !query.loading && <EmptyState title="Investigation introuvable" />}
      </div>
    </Screen>
  );
}
