import { useState } from "react";
import { Link } from "react-router-dom";
import { useMediaResources } from "@platform/data/mediaResources";
import { useToast } from "../components/Toast";
import { ArrowRightIcon, AwardIcon, DownloadIcon, LockIcon } from "../components/icons";
import LearnHeader from "../components/LearnHeader";
import { EmptyState, Screen, Sheet, Spinner } from "../components/ui";
import { isPrintableName, saveCertificate } from "../lib/certificate";
import { useProfile } from "../lib/profile";
import { DEFAULT_PASS_SCORE, useQuizResults } from "../lib/quiz";

/** Attestations des cours réussis sur ce téléphone, et prochain cours à suivre. */
export default function Certificates() {
  const courses = useMediaResources();
  const results = useQuizResults(courses.map((course) => course.slug));
  const toast = useToast();
  const passed = courses.filter((course) => (results[course.slug]?.percent ?? 0) >= (course.course?.passScore ?? DEFAULT_PASS_SCORE));
  const nextCourse = courses.find((course) => !passed.includes(course));
  const [target, setTarget] = useState<string | null>(null);
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [busy, setBusy] = useState(false);
  const course = courses.find((item) => item.slug === target);

  async function download() {
    const result = course && results[course.slug];
    if (!course || !result || !isPrintableName(name)) return;
    setBusy(true);
    try {
      await saveCertificate({ name: name.trim(), courseTitle: course.title, slug: course.slug, duration: course.duration, good: result.good, total: result.total, percent: result.percent });
      setTarget(null);
    } catch {
      toast("L'attestation n'a pas pu être créée");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Screen tab="apprendre" label="Attestations">
        <LearnHeader />
        <div className="flex flex-col gap-3.5 px-5 pt-1 pb-7">
          <div className="relative overflow-hidden rounded-[24px] bg-coal p-5 text-white shadow-lift">
            <span aria-hidden="true" className="absolute -top-24 -right-16 h-44 w-44 rounded-full bg-coal-soft" />
            <p className="relative text-[13px] text-white/80">Votre parcours d'éducation aux médias</p>
            <p className="relative mt-1 text-[30px] leading-9 font-semibold">
              {passed.length} <span className="text-base font-medium text-white/80">{passed.length > 1 ? "cours réussis" : "cours réussi"} sur {courses.length}</span>
            </p>
            <span className="relative mt-3 block h-1.5 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full rounded-full bg-brand" style={{ width: `${courses.length ? (passed.length / courses.length) * 100 : 0}%` }} />
            </span>
            <Link to="/apprendre" className="relative mt-4 inline-flex h-10 items-center gap-1.5 rounded-[14px] bg-brand px-4 text-[13px] font-semibold text-white">
              Voir les cours <ArrowRightIcon size={15} />
            </Link>
          </div>

          <h2 className="mt-1 text-[17px] font-semibold">Comment obtenir une attestation</h2>
          <ol className="card px-4 py-1">
            {[
              ["Suivre un cours", "À votre rythme, dans l'application"],
              ["Réussir le quiz", `${DEFAULT_PASS_SCORE} % de bonnes réponses au moins`],
              ["Télécharger l'attestation", "En PDF, à votre nom"],
            ].map(([title, text], index) => (
              <li key={title} className={`flex items-center gap-3 py-3 ${index ? "border-t border-[#F0F0F2]" : ""}`}>
                <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-xl bg-brand-soft text-sm font-semibold text-brand">{index + 1}</span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>

          <h2 className="mt-1 text-[17px] font-semibold">Mes attestations</h2>
          {passed.length === 0 ? (
            <EmptyState title="Pas encore d'attestation" text="Réussissez le quiz d'un cours pour obtenir votre première attestation." />
          ) : (
            passed.map((item) => (
              <div key={item.slug} className="card flex items-center gap-3.5 p-3.5">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px] bg-[#E6F2EA] text-[#1E7A3E]">
                  <AwardIcon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block text-xs text-muted">Quiz réussi · {results[item.slug]?.percent} %</span>
                </span>
                <button type="button" aria-label={`Télécharger l'attestation : ${item.title}`} onClick={() => setTarget(item.slug)} className="tap flex h-[42px] w-[42px] flex-none items-center justify-center rounded-[14px] border-0 bg-brand text-white">
                  <DownloadIcon size={18} />
                </button>
              </div>
            ))
          )}

          {nextCourse && (
            <Link to={`/apprendre/${nextCourse.slug}`} className="tap flex items-center gap-3.5 rounded-[22px] bg-[#FBEDE3] p-3.5">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px] bg-white text-ink">
                <LockIcon size={19} />
              </span>
              <span>
                <span className="block text-sm font-semibold">Prochain cours : {nextCourse.title}</span>
                <span className="block text-xs text-gray-600">Réussissez son quiz pour une nouvelle attestation</span>
              </span>
            </Link>
          )}
        </div>
      </Screen>

      <Sheet open={Boolean(course)} onClose={() => setTarget(null)} label="Télécharger l'attestation">
        <h2 className="text-[17px] font-semibold">Attestation : {course?.title}</h2>
        <label className="field mt-3.5">
          <span>Nom à inscrire (lettres latines)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
        </label>
        <button type="button" onClick={download} disabled={!isPrintableName(name) || busy} className="btn btn-red mt-3.5 w-full">
          {busy ? <Spinner /> : <DownloadIcon size={18} />} Télécharger (PDF)
        </button>
        <p className="mt-2 text-[11.5px] leading-4 text-muted">Attestation de suivi, sans contrôle d'identité. Votre nom n'est envoyé nulle part.</p>
      </Sheet>
    </>
  );
}
