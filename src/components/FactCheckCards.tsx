import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { FactCheckCard } from "@platform/types/factCheck";
import { formatDate } from "../lib/format";
import { thematiqueLabel, verdictOf } from "../lib/verdicts";
import { ArrowRightIcon } from "./icons";

/* Vérification publiée : ligne façon liste de conversations, ou carte avec le tampon en avant. */

const detailPath = (slug: string) => `/verifications/${encodeURIComponent(slug)}`;

/** Vignette carrée arrondie : le tampon du verdict sur sa teinte, avec une pastille de couleur. */
export function StampThumb({ verdict, size = 56 }: { verdict: string; size?: number }) {
  const v = verdictOf(verdict);
  return (
    <span className="relative flex flex-none items-center justify-center rounded-[18px]" style={{ width: size, height: size, background: v.tint }}>
      {v.stamp ? <img src={v.stamp} alt="" className="w-auto" style={{ height: size * 0.82 }} /> : <span className="text-[10px] font-semibold" style={{ color: v.ink }}>{v.label}</span>}
      <span aria-hidden="true" className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-[2.5px] border-page" style={{ background: v.ink }} />
    </span>
  );
}

/** Ligne : vignette, titre et thème à gauche, date à droite (liste « All Chats »). */
export function RowFactCard({
  item,
  action,
}: {
  item: Pick<FactCheckCard, "slug" | "title" | "verdict" | "thematique" | "publishedAt">;
  action?: ReactNode;
}) {
  const v = verdictOf(item.verdict);
  return (
    <div className="anim-rise flex items-center gap-3.5">
      <Link to={detailPath(item.slug)} className="tap flex min-w-0 flex-1 items-center gap-3.5 py-1">
        <StampThumb verdict={item.verdict} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="truncate text-[12px] font-semibold" style={{ color: v.ink }}>
              {v.label}
              {item.thematique ? <span className="font-normal text-muted"> · {thematiqueLabel(item.thematique)}</span> : null}
            </span>
            {!action && <span className="flex-none text-[11px] text-muted">{formatDate(item.publishedAt)}</span>}
          </span>
          <span className="mt-0.5 line-clamp-2 text-[13.5px] leading-[19px] font-semibold text-ink">{item.title}</span>
        </span>
      </Link>
      {action}
    </div>
  );
}

/** Carte large (Accueil, défilement horizontal) : tampon en grand sur sa teinte, titre dessous. */
export function DarkFactCard({ item }: { item: FactCheckCard }) {
  const v = verdictOf(item.verdict);
  return (
    <Link to={detailPath(item.slug)} className="tap block w-[200px] overflow-hidden rounded-[24px] bg-white shadow-card">
      <span className="relative flex h-[118px] items-center justify-center" style={{ background: v.tint }}>
        {v.stamp && <img src={v.stamp} alt={`Verdict : ${v.label}`} className="h-[92px] w-auto" />}
        <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-white/90 px-2 py-0.5 text-[10.5px] font-semibold text-ink">{thematiqueLabel(item.thematique)}</span>
      </span>
      <span className="block p-3.5">
        <span className="line-clamp-3 block h-[57px] text-[13px] leading-[19px] font-semibold text-ink">{item.title}</span>
        <span className="mt-2.5 flex items-center justify-between">
          <span className="text-[11px] text-muted">{formatDate(item.publishedAt)}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
            <ArrowRightIcon size={15} stroke={2.2} />
          </span>
        </span>
      </span>
    </Link>
  );
}
