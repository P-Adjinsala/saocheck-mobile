import { useState, type FormEvent } from "react";
import { api } from "@platform/services/api";
import { errorMessage } from "../lib/format";
import { useProfile } from "../lib/profile";
import { useReports } from "../lib/store";
import { Sheet, Spinner } from "./ui";

/*
 * « Envoyer à la rédaction » : formulaire public existant (POST /public/submissions, multipart).
 * La rédaction peut avoir besoin de recontacter la personne : le nom et l'adresse e-mail sont demandés par l'API.
 */

type Props = {
  open: boolean;
  onClose: () => void;
  onSent: () => void;
  text: string;
  url?: string;
  capture?: File | null;
};

const PLATFORMS = [
  ["whatsapp", "WhatsApp"],
  ["facebook", "Facebook"],
  ["tiktok", "TikTok"],
  ["autre", "Autre"],
] as const;

export default function SubmitSheet({ open, onClose, onSent, text, url = "", capture = null }: Props) {
  const reports = useReports();
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [platform, setPlatform] = useState<string>("whatsapp");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = name.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(email.trim()) && consent && !sending;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setSending(true);
    setError(null);
    const form = new FormData();
    form.set("name", name.trim());
    form.set("email", email.trim());
    form.set("platform", platform);
    form.set("consent", "true");
    if (text.trim()) form.set("claim", text.trim());
    if (/^https?:\/\//.test(url.trim())) form.set("url", url.trim());
    form.set("extra", "Envoyé depuis l'application mobile SaoCheck.");
    if (capture) form.append("files", capture, capture.name || "capture.jpg");
    try {
      await api.post("/public/submissions", form);
      reports.add({ text: text.trim() || url.trim() || "Capture d'écran", withCapture: Boolean(capture) });
      onSent();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} label="Envoyer à la rédaction">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div>
          <h2 className="text-[17px] font-semibold">Envoyer à la rédaction</h2>
          <p className="mt-1 text-[13.5px] leading-5 text-gray-600">
            La rédaction choisit les informations qu'elle vérifie. Vos coordonnées servent seulement à vous recontacter si besoin.
          </p>
        </div>
        <label className="field">
          <span>Votre nom</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={150} required />
        </label>
        <label className="field">
          <span>Adresse e-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required />
        </label>
        <fieldset>
          <legend className="text-xs font-semibold text-muted">Où l'avez-vous reçue ?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PLATFORMS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={platform === key}
                onClick={() => setPlatform(key)}
                className={`tap h-9 rounded-xl border-0 px-3.5 text-[13px] font-semibold ${platform === key ? "bg-coal text-white" : "bg-page text-gray-700"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-3 rounded-2xl bg-page p-3 text-[13px] leading-5 text-gray-700">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[#AF101A]" />
          J'accepte que SaoCheck utilise les informations transmises dans le cadre de son travail de vérification.
        </label>
        {capture && <p className="text-xs text-muted">La capture d'écran sera jointe à l'envoi.</p>}
        {error && (
          <p role="alert" className="rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
            {error}
          </p>
        )}
        <button type="submit" disabled={!ready} className="btn btn-dark mt-1 w-full">
          {sending ? (
            <>
              <Spinner /> Envoi…
            </>
          ) : (
            "Envoyer"
          )}
        </button>
      </form>
    </Sheet>
  );
}
