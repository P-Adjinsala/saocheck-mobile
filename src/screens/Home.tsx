import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { THEMATIQUES } from "@platform/constants/editorial";
import { useMediaResources } from "@platform/data/mediaResources";
import { Banner, CourseBanner } from "../components/CourseBanner";
import { RowFactCard } from "../components/FactCheckCards";
import { BellIcon, CameraIcon, ChevronIcon, ImageIcon, LinkIcon, ListIcon, PlusIcon, SearchIcon, ThemeIcon } from "../components/icons";
import { DarkHeader, ErrorState, Fab, headerIconClass, MoreLink, OfflineNote, Screen, SectionLabel, Skeleton } from "../components/ui";
import { errorMessage } from "../lib/format";
import { PHOTOS } from "../lib/photos";
import { useLatest, usePrefetch } from "../lib/offline";
import { useLastSeen, usePreferences } from "../lib/store";

type Section = "recentes" | "themes" | "cours";
const SECTIONS: [Section, string][] = [
  ["recentes", "Récentes"],
  ["themes", "Thèmes"],
  ["cours", "Cours"],
];

/* Tuiles de couleur, comme les pièces jointes de la maquette. */
const TILES = [
  { to: "/verifier?mode=texte", label: "Texte", color: "bg-tile-red", Icon: ListIcon },
  { to: "/verifier?mode=lien", label: "Lien", color: "bg-tile-dark", Icon: LinkIcon },
  { to: "/verifier?mode=capture", label: "Capture", color: "bg-tile-gray", Icon: CameraIcon },
  { to: "/image", label: "Image", color: "bg-tile-rose", Icon: ImageIcon },
];

const THEME_COLORS = ["bg-tile-red", "bg-tile-dark", "bg-tile-gray", "bg-tile-rose"];

function Recent() {
  const latest = useLatest(12);
  const courses = useMediaResources();
  const [prefs] = usePreferences();
  // Les dernières vérifications sont téléchargées en avance pour être lues sans réseau.
  usePrefetch(latest.items, !prefs.dataSaver && !latest.savedAt);
  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {TILES.map(({ to, label, color, Icon }) => (
          <Link key={label} to={to} className="tap flex flex-col items-center gap-1.5 text-xs font-medium text-ink">
            <span className={`tile h-[54px] w-[54px] ${color} shadow-card`}>
              <Icon size={22} stroke={2} />
            </span>
            {label}
          </Link>
        ))}
      </div>

      <section aria-label="À la une">
        <SectionLabel action={<MoreLink to="/apprendre">Cours</MoreLink>}>À la une</SectionLabel>
        {/* « À la une » défile à l'horizontale ; le reste de la page, à la verticale. */}
        <div className="hscroll -mx-5 mt-2.5 gap-3 px-5 pb-1" style={{ scrollPadding: "0 20px", overscrollBehaviorX: "contain" }}>
          <Banner to="/verifier" photo={PHOTOS.micro} tag="La rédaction vous écoute" title="Une rumeur circule ?" text="Envoyez-la à SaoCheck" cta="Vérifier" tone="dark" />
          {courses.slice(0, 5).map((course, index) => (
            <CourseBanner key={course.slug} course={course} index={index} />
          ))}
        </div>
      </section>

      <OfflineNote savedAt={latest.savedAt} />
      <SectionLabel action={<MoreLink to="/verifications" />}>Dernières vérifications</SectionLabel>
      {latest.error ? (
        <ErrorState message={errorMessage(latest.error)} onRetry={latest.reload} />
      ) : latest.loading && latest.items.length === 0 ? (
        [0, 1, 2].map((key) => <Skeleton key={key} className="h-16" />)
      ) : (
        <div className="-mt-1 flex flex-col gap-3">
          {latest.items.map((item) => (
            <RowFactCard key={item.slug} item={item} />
          ))}
        </div>
      )}
    </>
  );
}

function Themes() {
  return (
    <>
      <SectionLabel action={<MoreLink to="/themes">Toutes</MoreLink>}>Vérifications par thème</SectionLabel>
      <div className="flex flex-col gap-2.5">
        {THEMATIQUES.map((theme, index) => (
          <Link key={theme.key} to={`/themes?t=${theme.key}`} className="tap flex items-center gap-3.5 rounded-[20px] bg-white p-3 shadow-card">
            <span className={`tile h-12 w-12 ${THEME_COLORS[index % THEME_COLORS.length]}`}>
              <ThemeIcon theme={theme.key} size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold">{theme.label}</span>
              <span className="block text-xs text-muted">Voir les vérifications</span>
            </span>
            <ChevronIcon size={18} className="text-muted" />
          </Link>
        ))}
      </div>
    </>
  );
}

function Courses() {
  const courses = useMediaResources();
  return (
    <>
      <SectionLabel action={<MoreLink to="/apprendre">Apprendre</MoreLink>}>
        Éducation aux médias · {courses.length} cours
      </SectionLabel>
      {courses.map((course, index) => (
        <CourseBanner key={course.slug} course={course} index={index} wide />
      ))}
    </>
  );
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const section = (SECTIONS.some(([key]) => key === params.get("s")) ? params.get("s") : "recentes") as Section;
  const latest = useLatest(12);
  const [lastSeen, setLastSeen] = useLastSeen();
  // Premier lancement : la date de référence est posée maintenant, les vérifications déjà publiées ne sont pas « nouvelles ».
  useEffect(() => {
    if (!lastSeen) setLastSeen(new Date().toISOString());
  }, [lastSeen, setLastSeen]);
  const hasNews = Boolean(lastSeen) && latest.items.some((item) => item.publishedAt > lastSeen);

  return (
    <Screen
      tab="accueil"
      label="Accueil"
      fab={
        <Fab to="/verifier" label="Vérifier une information">
          <PlusIcon size={24} stroke={2.4} />
        </Fab>
      }
    >
      <DarkHeader
        title="SaoCheck"
        left={
          <Link to="/notifications" aria-label={hasNews ? "Notifications, nouveautés non lues" : "Notifications"} className={`${headerIconClass} relative`}>
            <BellIcon size={22} stroke={1.8} />
            {hasNews && <span className="absolute top-2.5 right-3 h-2 w-2 rounded-full bg-brand ring-2 ring-coal" />}
          </Link>
        }
        right={
          <Link to="/recherche" aria-label="Rechercher" className={headerIconClass}>
            <SearchIcon size={22} stroke={1.9} />
          </Link>
        }
      >
        <div role="tablist" aria-label="Sections de l'accueil" className="segmented">
          {SECTIONS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={section === key} onClick={() => setParams(key === "recentes" ? {} : { s: key }, { replace: true })}>
              {label}
            </button>
          ))}
        </div>
      </DarkHeader>

      <div key={section} className="anim-fade flex flex-col gap-4 px-5 pt-1 pb-24">
        {section === "recentes" && <Recent />}
        {section === "themes" && <Themes />}
        {section === "cours" && <Courses />}
      </div>
    </Screen>
  );
}
