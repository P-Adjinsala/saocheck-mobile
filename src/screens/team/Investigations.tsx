import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, BackIcon } from "../../components/icons";
import { DarkHeader, EmptyState, ErrorState, headerIconClass, Screen, Skeleton } from "../../components/ui";
import { errorMessage, formatDate } from "../../lib/format";
import { STATUS_LABELS, useInvestigationList } from "../../lib/team";
import TeamTabs from "./TeamTabs";

const FILTERS: [string, string][] = [
  ["open", "Ouvertes"],
  ["in_review", "En relecture"],
  ["closed", "Clôturées"],
];

const PRIORITY: Record<string, string> = { urgent: "Urgente", high: "Haute", normal: "Normale", low: "Basse" };

/** Investigations de l'équipe, par statut. */
export default function Investigations() {
  const [status, setStatus] = useState("open");
  const list = useInvestigationList(status);
  const items = list.data?.items ?? [];

  return (
    <Screen tab="verifier" label="Investigations">
      <DarkHeader
        title="Espace équipe"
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
        <div role="tablist" aria-label="Statut" className="segmented-light">
          {FILTERS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={status === key} onClick={() => setStatus(key)} className="tap">
              {label}
            </button>
          ))}
        </div>
        {list.error ? (
          <ErrorState message={errorMessage(list.error)} onRetry={list.reload} />
        ) : list.loading && !list.data ? (
          [0, 1, 2].map((key) => <Skeleton key={key} className="h-24" />)
        ) : items.length === 0 ? (
          <EmptyState title="Aucune investigation" text={`Aucune investigation « ${STATUS_LABELS[status]?.toLowerCase()} » pour l'instant.`} />
        ) : (
          items.map((item) => (
            <Link key={item.id} to={`/equipe/investigations/${item.id}`} className={`tap card anim-rise flex items-center gap-3 p-4 ${list.stale ? "opacity-60" : ""}`}>
              <span className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-brand">{item.reference}</span>
                <span className="mt-0.5 line-clamp-2 block text-[14.5px] leading-5 font-semibold">{item.title}</span>
                <span className="mt-1 block text-xs text-muted">
                  {formatDate(item.created_at)} · priorité {PRIORITY[item.priority]?.toLowerCase() ?? item.priority}
                  {item.assignee ? ` · ${item.assignee.full_name}` : ""}
                </span>
              </span>
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-page">
                <ArrowRightIcon size={16} stroke={2.2} />
              </span>
            </Link>
          ))
        )}
      </div>
    </Screen>
  );
}
