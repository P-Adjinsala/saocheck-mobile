import { useState } from "react";
import { useParams } from "react-router-dom";
import { useCourse } from "@platform/data/mediaResources";
import type { QuizQuestion } from "@platform/services/publicPublications";
import BlockView from "../components/BlockView";
import { useToast } from "../components/Toast";
import { ArrowRightIcon, AwardIcon, ChevronDownIcon, DownloadIcon } from "../components/icons";
import { ActionBar, BackButton, EmptyState, Skeleton, Spinner } from "../components/ui";
import { isPrintableName, saveCertificate } from "../lib/certificate";
import { mediaUrl } from "../lib/env";
import { useProfile } from "../lib/profile";
import { DEFAULT_PASS_SCORE, readQuizResult, saveQuizResult, type QuizResult } from "../lib/quiz";

/** Quiz final : une question à la fois, correction et explication, puis score et attestation. */
function Quiz({ slug, title, duration, quiz, passScore }: { slug: string; title: string; duration?: string; quiz: QuizQuestion[]; passScore: number }) {
  const toast = useToast();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(() => readQuizResult(slug));
  const [started, setStarted] = useState(false);
  const [name, setName] = useState(useProfile().name);
  const [busy, setBusy] = useState(false);
  const question = quiz[index];
  const passed = Boolean(result && result.percent >= passScore);

  function next() {
    const score = good + (picked === question.answer ? 1 : 0);
    if (index + 1 < quiz.length) {
      setGood(score);
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const final = { good: score, total: quiz.length, percent: Math.round((score / quiz.length) * 100) };
    saveQuizResult(slug, final);
    setResult(final);
    setStarted(false);
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setGood(0);
    setStarted(true);
  }

  async function certificate() {
    if (!result || !isPrintableName(name)) return;
    setBusy(true);
    try {
      await saveCertificate({ name: name.trim(), courseTitle: title, slug, duration, good: result.good, total: result.total, percent: result.percent });
    } catch {
      toast("L'attestation n'a pas pu être créée");
    } finally {
      setBusy(false);
    }
  }

  if (!started) {
    return (
      <div className="flex flex-col gap-3">
        {result && (
          <div role="status" className={`flex items-center gap-4 rounded-[22px] p-4 ${passed ? "bg-coal text-white" : "bg-white shadow-card"}`}>
            <span className={`flex h-[70px] w-[70px] flex-none flex-col items-center justify-center rounded-full ${passed ? "bg-brand" : "bg-page"}`}>
              <span className="text-xl leading-none font-semibold">{result.percent}%</span>
              <span className="mt-1 text-[10.5px] opacity-80">
                {result.good}/{result.total}
              </span>
            </span>
            <span>
              <span className="block text-base font-semibold">{passed ? "Quiz réussi !" : "Pas encore réussi"}</span>
              <span className={`mt-0.5 block text-[13px] leading-[19px] ${passed ? "text-white/80" : "text-gray-600"}`}>
                {passed ? "Vous pouvez télécharger votre attestation." : `Il faut ${passScore} % de bonnes réponses pour l'attestation.`}
              </span>
            </span>
          </div>
        )}
        {passed && (
          <div className="rounded-[22px] border-2 border-dashed border-gray-300 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <AwardIcon size={18} className="text-brand" /> Votre attestation
            </p>
            <label className="field mt-3">
              <span>Nom à inscrire (lettres latines)</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
            </label>
            {name && !isPrintableName(name) && <p className="mt-1.5 text-xs text-brand">Écrivez le nom en lettres latines (3 à 80 caractères).</p>}
            <button type="button" onClick={certificate} disabled={!isPrintableName(name) || busy} className="btn btn-red mt-3 w-full">
              {busy ? <Spinner /> : <DownloadIcon size={18} />} Télécharger l'attestation (PDF)
            </button>
            <p className="mt-2 text-[11.5px] leading-4 text-muted">Attestation de suivi, sans contrôle d'identité ; ce n'est pas une certification officielle. Votre nom n'est envoyé nulle part.</p>
          </div>
        )}
        <button type="button" onClick={restart} className={`btn w-full ${result ? "btn-soft" : "btn-dark"}`}>
          {result ? "Refaire le quiz" : `Commencer le quiz (${quiz.length} questions)`}
        </button>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="font-semibold text-ink">Question {index + 1}</span>
        <span>
          {index + 1} / {quiz.length}
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#F0F0F2]">
        <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${((index + (picked !== null ? 1 : 0)) / quiz.length) * 100}%` }} />
      </div>
      <p className="mt-3.5 text-[14.5px] leading-[21px] font-semibold">{question.question}</p>
      <div className="mt-2.5 flex flex-col gap-2">
        {question.options.map((option, i) => {
          const isAnswer = i === question.answer;
          const look =
            picked === null ? "border-gray-200 bg-white" : isAnswer ? "border-[#1E7A3E] bg-[#E6F2EA]" : i === picked ? "border-brand bg-brand-soft" : "border-gray-200 bg-white opacity-70";
          return (
            <button key={i} type="button" disabled={picked !== null} onClick={() => setPicked(i)} className={`tap flex min-h-12 items-center gap-2.5 rounded-[14px] border-[1.5px] px-3.5 py-2.5 text-left text-sm font-medium ${look}`}>
              <span className={`h-[22px] w-[22px] flex-none rounded-full border-[1.5px] ${picked === null ? "border-gray-300" : isAnswer ? "border-[#1E7A3E] bg-[#1E7A3E]" : i === picked ? "border-brand bg-brand" : "border-gray-300"}`} />
              {option}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="anim-rise mt-3">
          <div className={`rounded-[14px] px-3.5 py-3 ${picked === question.answer ? "bg-[#E6F2EA]" : "bg-brand-soft"}`}>
            <p className={`text-[13px] font-semibold ${picked === question.answer ? "text-[#1E7A3E]" : "text-brand"}`}>{picked === question.answer ? "Bonne réponse" : "Pas tout à fait"}</p>
            {question.explanation && <p className="mt-1 text-[13px] leading-[19px] text-gray-700">{question.explanation}</p>}
          </div>
          <button type="button" onClick={next} className="btn btn-dark mt-3 h-12 w-full text-sm">
            {index + 1 < quiz.length ? "Question suivante" : "Voir mon résultat"}
          </button>
        </div>
      )}
    </div>
  );
}

/** Un cours EMI : présentation, objectifs, modules dépliables et quiz final. */
export default function Course() {
  const { slug } = useParams();
  const { resource: course, loading } = useCourse(slug);
  const [open, setOpen] = useState<number | null>(0);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col gap-4 px-5" style={{ paddingTop: "var(--top)" }} aria-busy="true">
        <BackButton to="/apprendre" />
        <Skeleton className="h-52" />
        <Skeleton className="h-40" />
      </div>
    );
  }
  if (!course) {
    return (
      <div className="flex flex-1 flex-col px-5" style={{ paddingTop: "var(--top)" }}>
        <BackButton to="/apprendre" />
        <div className="mt-6">
          <EmptyState title="Cours introuvable" text="Ce cours n'existe pas ou n'est plus disponible." />
        </div>
      </div>
    );
  }

  const quiz = course.course?.quiz ?? [];
  const objectives = course.course?.objectives ?? [];
  const passScore = course.course?.passScore ?? DEFAULT_PASS_SCORE;
  const toQuiz = () => document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <div className="absolute left-5 z-30 [&>button]:bg-white/95 [&>button]:shadow-[0_2px_10px_rgba(17,24,39,0.14)]" style={{ top: "var(--top)" }}>
        <BackButton to="/apprendre" />
      </div>
      <main className="screen-scroll" aria-label={course.title}>
        <div className="relative h-[240px] bg-coal">{course.image && <img src={mediaUrl(course.image.url)} alt={course.image.alt} className="h-full w-full object-cover" />}</div>
        <div className="relative -mt-7 flex flex-col gap-3.5 rounded-t-[28px] bg-page px-5 pt-[22px] pb-10">
          <div>
            <span className="text-xs font-semibold text-brand">Éducation aux médias</span>
            <h1 className="mt-1 text-[22px] leading-7 font-semibold">{course.title}</h1>
            {course.introHtml ? (
              <div className="rich mt-2 text-sm" dangerouslySetInnerHTML={{ __html: course.introHtml }} />
            ) : (
              course.intro.map((para, index) => (
                <p key={index} className="mt-2 text-sm leading-[21px] text-gray-600">
                  {para}
                </p>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {[course.course?.sheet?.level, course.duration, `${course.blocks.length} modules`].filter(Boolean).map((label) => (
              <span key={label} className="rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-gray-700">
                {label}
              </span>
            ))}
          </div>

          {objectives.length > 0 && (
            <div className="card px-4 py-3.5">
              <h2 className="text-[15px] font-semibold">Objectifs</h2>
              <ul className="mt-2 list-disc pl-5 text-[13.5px] leading-5 text-gray-700">
                {objectives.map((item, index) => (
                  <li key={index} className="mb-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card overflow-hidden">
            <h2 className="px-4 pt-3.5 pb-1 text-[15px] font-semibold">Programme</h2>
            {course.blocks.map((block, index) => (
              <div key={index} className="border-t border-[#F0F0F2] first-of-type:border-0">
                <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)} className="flex w-full items-center gap-3 border-0 bg-transparent px-4 py-3 text-left">
                  <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-[10px] bg-page text-[12.5px] font-semibold">{index + 1}</span>
                  <span className="flex-1">
                    <span className="block text-[13.5px] leading-[19px] font-semibold">{block.title}</span>
                    {block.duration && <span className="block text-[11.5px] text-muted">{block.duration}</span>}
                  </span>
                  <ChevronDownIcon size={18} className={`flex-none transition-transform ${open === index ? "rotate-180" : ""}`} />
                </button>
                {open === index && (
                  <div className="anim-fade px-4 pb-4">
                    <BlockView block={block} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {quiz.length > 0 && (
            <section id="quiz" className="scroll-mt-6">
              <h2 className="mb-2.5 text-[17px] font-semibold">Quiz final</h2>
              <Quiz slug={course.slug} title={course.title} duration={course.duration} quiz={quiz} passScore={passScore} />
            </section>
          )}
        </div>
      </main>
      {quiz.length > 0 && (
        <ActionBar small="Durée du cours" big={course.duration ?? `${course.blocks.length} modules`}>
          <button type="button" onClick={toQuiz} className="btn btn-red flex-1">
            Passer le quiz <ArrowRightIcon size={18} />
          </button>
        </ActionBar>
      )}
    </>
  );
}
