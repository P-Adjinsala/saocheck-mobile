import { Link } from "react-router-dom";
import { useMediaResources } from "@platform/data/mediaResources";
import { ArrowRightIcon, AwardIcon } from "../components/icons";
import { CourseBanner } from "../components/CourseBanner";
import LearnHeader from "../components/LearnHeader";
import { Screen, SectionTitle } from "../components/ui";
import { mediaUrl } from "../lib/env";
import { DEFAULT_PASS_SCORE, useQuizResults } from "../lib/quiz";
import { usePreferences } from "../lib/store";

/** Cours d'éducation aux médias et à l'information : ceux du site, et ceux publiés par l'équipe. */
export default function Learn() {
  const courses = useMediaResources();
  const [prefs] = usePreferences();
  const results = useQuizResults(courses.map((course) => course.slug));
  const passed = courses.filter((course) => (results[course.slug]?.percent ?? 0) >= (course.course?.passScore ?? DEFAULT_PASS_SCORE)).length;

  return (
    <Screen tab="apprendre" label="Apprendre">
      <LearnHeader />

      <div className="flex flex-col gap-4 px-5 pt-1 pb-7">
        <Link to="/attestations" className="tap flex items-center gap-3.5 rounded-[20px] bg-white p-3.5 shadow-card">
          <span className="tile h-12 w-12 bg-tile-dark">
            <AwardIcon size={22} />
          </span>
          <span className="flex-1">
            <span className="block text-[13.5px] font-semibold">
              {passed} {passed > 1 ? "cours réussis" : "cours réussi"} sur {courses.length}
            </span>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#ECECEF]">
              <span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${courses.length ? (passed / courses.length) * 100 : 0}%` }} />
            </span>
          </span>
          <span className="text-xs font-semibold text-brand">Attestations</span>
        </Link>
        <section aria-label="À la une">
          <h2 className="text-[17px] font-semibold">À la une</h2>
          {/* Défilement horizontal uniquement */}
          <div className="hscroll -mx-5 mt-2.5 gap-3 px-5 pb-1" style={{ scrollPadding: "0 20px", overscrollBehaviorX: "contain" }}>
            {courses.map((course, index) => (
              <CourseBanner key={course.slug} course={course} index={index} />
            ))}
          </div>
        </section>

        <SectionTitle title="Tous les cours" action={<span className="text-[12.5px] text-muted">{courses.length} cours</span>} />

        {courses.map((course, index) => {
          const result = results[course.slug];
          const ok = (result?.percent ?? 0) >= (course.course?.passScore ?? DEFAULT_PASS_SCORE);
          return (
            <Link key={course.slug} to={`/apprendre/${course.slug}`} className="tap flex items-center gap-3.5 py-0.5">
              <span className="relative h-[60px] w-[60px] flex-none">
                {course.image && !prefs.dataSaver ? (
                  <img src={mediaUrl(course.image.url)} alt="" loading="lazy" className="h-[60px] w-[60px] rounded-[18px] object-cover" />
                ) : (
                  <span className="block h-[60px] w-[60px] rounded-[18px] bg-brand-soft" />
                )}
                <span className="absolute -top-1 -right-1 flex h-[24px] w-[24px] items-center justify-center rounded-full border-[2.5px] border-page bg-brand text-[11px] font-semibold text-white">{index + 1}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">{course.title}</span>
                <span className="mt-1 block text-xs text-muted">
                  {ok ? "Réussi · attestation disponible" : [course.duration, "quiz et attestation"].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl ${ok ? "bg-[#E6F2EA] text-[#1E7A3E]" : "bg-white text-ink shadow-card"}`}>
                <ArrowRightIcon size={16} stroke={2.2} />
              </span>
            </Link>
          );
        })}
      </div>
    </Screen>
  );
}
