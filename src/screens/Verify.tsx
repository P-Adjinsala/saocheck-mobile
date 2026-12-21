import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BackIcon, CameraIcon, CloseIcon, ImageIcon, LockIcon, SearchIcon } from "../components/icons";
import { DarkHeader, headerIconClass, Screen } from "../components/ui";
import { takeIncoming } from "../lib/incoming";
import { setPending } from "../lib/pending";

type Mode = "texte" | "lien" | "capture";
const MODES: [Mode, string][] = [
  ["texte", "Texte"],
  ["lien", "Lien"],
  ["capture", "Capture"],
];
const MAX = 1000;

/** Vérifier une affirmation reçue : texte collé, lien partagé ou capture d'écran. */
export default function Verify() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = (MODES.some(([key]) => key === params.get("mode")) ? params.get("mode") : "texte") as Mode;
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [capture, setCapture] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Contenu reçu par le menu « Partager » d'Android.
  useEffect(() => {
    const shared = takeIncoming();
    if (!shared) return;
    if (shared.text) setText(shared.text.slice(0, MAX));
    if (shared.url) setUrl(shared.url);
    if (shared.file) {
      setCapture(shared.file);
      setPreview(URL.createObjectURL(shared.file));
    }
  }, []);

  const ready = mode === "texte" ? text.trim().length >= 15 : mode === "lien" ? /^https?:\/\/\S+\.\S+/.test(url.trim()) : Boolean(capture);

  async function paste() {
    try {
      const clip = await navigator.clipboard.readText();
      if (mode === "lien") setUrl(clip.trim());
      else setText(clip.slice(0, MAX));
    } catch {
      /* Presse-papiers refusé : la personne colle elle-même dans le champ. */
    }
  }

  function pick(file: File | undefined) {
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setCapture(file);
    setPreview(URL.createObjectURL(file));
  }

  function check() {
    if (!ready) return;
    // Dans un lien, les mots de l'adresse (titre de l'article) servent à la recherche.
    const words = mode === "lien" ? decodeURIComponent(url).replace(/^https?:\/\/[^/]+/, "").replace(/[-_/.?=&#+]+/g, " ") : "";
    setPending({
      query: `${words} ${text}`.trim(),
      text: text.trim(),
      url: mode === "lien" ? url.trim() : "",
      capture: mode === "capture" ? capture : null,
    });
    navigate("/verifier/resultat");
  }

  return (
    <Screen
      tab="verifier"
      label="Vérifier une affirmation"
      footer={
        <div className="flex-none bg-page px-5 pt-2 pb-3">
          <button type="button" disabled={!ready} onClick={check} className="btn btn-dark w-full">
            <SearchIcon /> Vérifier
          </button>
        </div>
      }
    >
      <DarkHeader
        title="Vérifier"
        subtitle="Une information reçue"
        left={
          <Link to="/accueil" aria-label="Retour à l'accueil" className={headerIconClass}>
            <BackIcon size={22} />
          </Link>
        }
        right={
          <Link to="/image" aria-label="Analyser une image" className={headerIconClass}>
            <ImageIcon size={22} stroke={1.9} />
          </Link>
        }
      >
        <div role="tablist" aria-label="Que voulez-vous vérifier ?" className="segmented">
          {MODES.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={mode === key} onClick={() => setParams({ mode: key }, { replace: true })}>
              {label}
            </button>
          ))}
        </div>
      </DarkHeader>

      <div className="flex flex-col gap-3.5 px-5 pt-1 pb-6">
        {mode === "texte" && (
          <div className="card anim-fade p-4">
            <label htmlFor="message" className="text-xs font-semibold text-brand">
              Message à vérifier
            </label>
            <textarea
              id="message"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX))}
              rows={7}
              placeholder="Collez ici le message reçu sur WhatsApp, Facebook ou TikTok…"
              className="mt-1.5 w-full resize-none border-0 bg-transparent text-[14.5px] leading-[22px] outline-none placeholder:text-[#9CA3AF]"
            />
            <div className="mt-2 flex items-center justify-between border-t border-[#F0F0F2] pt-3">
              <span className="text-xs text-muted">
                {text.length} / {MAX} caractères
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={paste} className="tap h-9 rounded-xl border-0 bg-page px-3.5 text-[13px] font-semibold">
                  Coller
                </button>
                <button type="button" onClick={() => setText("")} disabled={!text} className="tap h-9 rounded-xl border-0 bg-page px-3.5 text-[13px] font-semibold disabled:opacity-40">
                  Effacer
                </button>
              </span>
            </div>
          </div>
        )}

        {mode === "lien" && (
          <div className="anim-fade flex flex-col gap-3">
            <label className="field">
              <span>Lien de la publication</span>
              <input type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
            </label>
            <label className="field">
              <span>Ce que dit la publication (facultatif)</span>
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value.slice(0, MAX))} placeholder="Quelques mots aident la recherche" />
            </label>
            <button type="button" onClick={paste} className="tap h-9 self-start rounded-xl border-0 bg-white px-3.5 text-[13px] font-semibold shadow-card">
              Coller le lien
            </button>
          </div>
        )}

        {mode === "capture" && (
          <div className="anim-fade flex flex-col gap-3">
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            {preview ? (
              <div className="relative overflow-hidden rounded-3xl shadow-lift">
                <img src={preview} alt="Capture d'écran choisie" className="max-h-72 w-full bg-gray-900 object-contain" />
                <button
                  type="button"
                  aria-label="Retirer la capture"
                  onClick={() => {
                    setCapture(null);
                    setPreview(null);
                  }}
                  className="tap absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl border-0 bg-white/95"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileInput.current?.click()} className="tap card flex h-44 flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 text-sm font-semibold text-gray-700">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <CameraIcon size={24} />
                </span>
                Choisir une capture d'écran
              </button>
            )}
            <label className="field">
              <span>Que dit la capture ? (facultatif)</span>
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value.slice(0, MAX))} placeholder="Recopiez la phrase principale pour lancer la recherche" />
            </label>
          </div>
        )}

        <div className="card p-4">
          <p className="text-[13.5px] font-semibold">Avant de partager, demandez-vous :</p>
          <ul className="mt-2 list-disc pl-5 text-[13px] leading-6 text-gray-700">
            <li>Qui est la source, et peut-on la retrouver ?</li>
            <li>La promesse est-elle trop belle pour être vraie ?</li>
            <li>Le message vous pousse-t-il à agir vite ?</li>
          </ul>
        </div>

        <p className="flex gap-2.5 px-1 text-xs leading-[18px] text-muted">
          <LockIcon size={16} className="mt-px flex-none" />
          La recherche se fait sur votre téléphone, parmi les vérifications publiées. Rien n'est envoyé, sauf si vous choisissez de l'envoyer à la rédaction.
        </p>
      </div>
    </Screen>
  );
}
