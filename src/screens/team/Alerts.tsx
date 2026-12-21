import { useState } from "react";
import { useAuth } from "@platform/context/AuthContext";
import { useToast } from "../../components/Toast";
import { Link } from "react-router-dom";
import { BackIcon, BellIcon, CheckIcon } from "../../components/icons";
import { DarkHeader, EmptyState, ErrorState, headerIconClass, Screen, Skeleton } from "../../components/ui";
import { errorMessage, formatDateTime } from "../../lib/format";
import { acknowledgeAlert, RISK_LABELS, useAlertCount, useAlerts } from "../../lib/team";
import TeamTabs from "./TeamTabs";

/** Alertes de la veille : à traiter, ou déjà traitées. Réservé à l'équipe connectée. */
export default function Alerts() {
  const { user } = useAuth();
  const toast = useToast();
  const [done, setDone] = useState(false);
  const list = useAlerts(done);
  const open = useAlertCount(false);
  const closed = useAlertCount(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(id: string, value: boolean) {
    setBusy(id);
    try {
      await acknowledgeAlert(id, value);
      toast(value ? "Alerte marquée comme traitée" : "Alerte rouverte");
    } catch (err) {
      toast(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen tab="verifier" label="Alertes de la veille">
      <DarkHeader
        title="Espace équipe"
        subtitle={user ? user.full_name : undefined}
        left={
          <Link to="/profil" aria-label="Profil" className={headerIconClass}>
            <BackIcon size={22} />
          </Link>
        }
        right={<span />}
      >
        <TeamTabs />
      </DarkHeader>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-7">
        <div role="tablist" aria-label="Alertes" className="segmented-light">
          {[
            [false, `À traiter${open.data ? ` · ${open.data.total}` : ""}`],
            [true, `Traitées${closed.data ? ` · ${closed.data.total}` : ""}`],
          ].map(([value, label]) => (
            <button
              key={String(value)}
              type="button"
              role="tab"
              aria-selected={done === value}
              onClick={() => setDone(value as boolean)}
              className="tap"
            >
              {label as string}
            </button>
          ))}
        </div>
        {list.error ? (
          <ErrorState message={errorMessage(list.error)} onRetry={list.reload} />
        ) : list.loading && !list.data ? (
          [0, 1].map((key) => <Skeleton key={key} className="h-32" />)
        ) : (list.data?.items ?? []).length === 0 ? (
          <EmptyState title={done ? "Aucune alerte traitée" : "Aucune alerte à traiter"} text={done ? undefined : "La veille n'a rien signalé de nouveau."} />
        ) : (
          list.data!.items.map((alert) => {
            const risk = RISK_LABELS[alert.risk_level] ?? RISK_LABELS.low;
            return (
              <article key={alert.id} className={`card anim-rise p-4 ${list.stale ? "opacity-60" : ""}`}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold" style={{ color: risk.color }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: risk.color }} />
                    {risk.label}
                  </span>
                  <span className="text-muted">{formatDateTime(alert.created_at)}</span>
                </div>
                <h2 className="mt-2 text-[15px] leading-[21px] font-semibold">{alert.title}</h2>
                {alert.message && <p className="mt-1 text-[13px] leading-[19px] text-gray-600">{alert.message}</p>}
                <p className="mt-1.5 text-xs text-muted">{[alert.platform, alert.source_name, alert.claim_reference].filter(Boolean).join(" · ")}</p>
                <button
                  type="button"
                  disabled={busy === alert.id}
                  onClick={() => toggle(alert.id, !alert.acknowledged)}
                  className={`tap mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-[14px] border-0 text-[13px] font-semibold ${alert.acknowledged ? "bg-page text-ink" : "bg-brand text-white"}`}
                >
                  {alert.acknowledged ? "Rouvrir" : (
                    <>
                      <CheckIcon size={16} stroke={2.4} /> Marquer comme traitée
                    </>
                  )}
                </button>
              </article>
            );
          })
        )}
        <p className="flex gap-2.5 px-1 text-xs leading-[18px] text-muted">
          <BellIcon size={16} className="mt-px flex-none" />
          Les notifications sur le téléphone viendront dans une prochaine version : elles diront seulement « Nouvelle alerte de la veille », jamais le contenu.
        </p>
      </div>
    </Screen>
  );
}
