import { Link } from "react-router-dom";
import type { MediaResource } from "@platform/data/mediaResources";
import { mediaUrl } from "../lib/env";
import { usePreferences } from "../lib/store";

/*
 * Bannière « À la une » : texte à gauche, photo découpée en demi-cercle à droite.
 * Trois tons qui alternent : blanc, anthracite (lueur rouge), rose pâle.
 */

export type BannerTone = "light" | "dark" | "rose";

const BACKGROUNDS: Record<BannerTone, string> = {
  light: "#ffffff",
  dark: "radial-gradient(120% 95% at 100% 0%, rgba(175,16,26,.55) 0%, rgba(175,16,26,0) 58%), linear-gradient(165deg, #2E3036 0%, #1C1D21 100%)",
  rose: "#F6E7E8",
};

export function Banner({
  to,
  photo,
  tag,
  title,
  text,
  cta,
  tone = "light",
  wide = false,
}: {
  to: string;
  photo?: string;
  tag: string;
  title: string;
  text: string;
  cta: string;
  tone?: BannerTone;
  wide?: boolean;
}) {
  const [prefs] = usePreferences();
  const dark = tone === "dark";
  return (
    <Link
      to={to}
      className={`tap relative block h-[158px] flex-none overflow-hidden rounded-3xl shadow-card ${wide ? "w-full" : "w-[318px]"}`}
      style={{ background: BACKGROUNDS[tone] }}
    >
      {photo && !prefs.dataSaver ? (
        <img src={photo} alt="" loading="lazy" className="absolute top-0 right-0 h-full w-[46%] object-cover" style={{ borderRadius: "50% 0 0 50% / 50% 0 0 50%" }} />
      ) : (
        <span aria-hidden="true" className="absolute top-0 right-0 h-full w-[46%] bg-brand/15" style={{ borderRadius: "50% 0 0 50% / 50% 0 0 50%" }} />
      )}
      <span className="absolute top-4 bottom-4 left-4 flex w-[calc(54%-28px)] flex-col items-start">
        <span className={`max-w-full truncate rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ${dark ? "bg-white/15 text-white" : tone === "rose" ? "bg-white text-brand" : "bg-brand-soft text-brand"}`}>{tag}</span>
        <span className={`mt-2 line-clamp-2 w-full text-[15px] leading-5 font-semibold break-words ${dark ? "text-white" : "text-ink"}`}>{title}</span>
        <span className={`mt-1 line-clamp-1 w-full text-xs ${dark ? "text-white/75" : "text-gray-600"}`}>{text}</span>
        <span className={`mt-auto inline-flex h-8 items-center rounded-xl px-3.5 text-[12.5px] font-semibold ${dark ? "bg-white text-ink" : "bg-brand text-white"}`}>{cta}</span>
      </span>
    </Link>
  );
}

const TONES: BannerTone[] = ["light", "rose", "dark"];

/** Un cours EMI en bannière. */
export function CourseBanner({ course, index, wide = false }: { course: MediaResource; index: number; wide?: boolean }) {
  return (
    <Banner
      to={`/apprendre/${course.slug}`}
      photo={course.image ? mediaUrl(course.image.url) : undefined}
      tag={`Cours ${index + 1}${course.duration ? ` · ${course.duration}` : ""}`}
      title={course.title}
      text="Quiz et attestation"
      cta="Commencer"
      tone={TONES[index % TONES.length]}
      wide={wide}
    />
  );
}
