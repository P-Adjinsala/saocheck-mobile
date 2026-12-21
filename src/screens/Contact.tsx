import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { contactInfo } from "@platform/data/contactInfo";
import { api } from "@platform/services/api";
import { SeatedReader, StandingWriter } from "../components/ContactFigures";
import { CheckIcon } from "../components/icons";
import { BackButton, Screen, Spinner } from "../components/ui";
import { factCheckLink } from "../lib/env";
import { errorMessage } from "../lib/format";
import { useProfile } from "../lib/profile";

const MOTIFS = [
  ["editorial", "Contact éditorial"],
  ["partenariat", "Partenariat"],
  ["formation", "Formation"],
  ["correction", "Signaler une erreur"],
] as const;

type Motif = (typeof MOTIFS)[number][0];

/** Nous contacter : formulaire de contact du site (POST /public/contact). */
export default function Contact() {
  const [params] = useSearchParams();
  const ref = params.get("ref");
  const [motif, setMotif] = useState<Motif>(params.get("motif") === "correction" ? "correction" : "editorial");
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [message, setMessage] = useState(ref ? `À propos de la vérification : ${factCheckLink(ref)}\n\n` : "");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const ready = name.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(email.trim()) && message.trim().length >= 10 && state === "idle";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setState("sending");
    setError(null);
    const label = MOTIFS.find(([key]) => key === motif)?.[1] ?? "Contact";
    try {
      await api.post("/public/contact", { name: name.trim(), email: email.trim(), category: motif, subject: `${label} (application mobile)`, message: message.trim() });
      setState("sent");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  }

  return (
    <Screen tab="profil" label="Nous contacter">
      <div className="contact-bg min-h-full pb-28" style={{ paddingTop: "var(--top)" }}>
        <div className="px-4 pt-1">
          <BackButton plain to="/profil" />
        </div>

        <div className="relative mx-5 mt-1">
          <div className="anim-rise rounded-[22px] bg-white px-6 pt-7 pb-[104px] shadow-[0_24px_48px_rgba(175,16,26,0.10)]">
            {state === "sent" ? (
              <div className="flex flex-col items-center pt-6 pb-10 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F2EA] text-[#1E7A3E]">
                  <CheckIcon size={36} stroke={2.4} />
                </span>
                <h1 className="mt-5 text-[22px] font-semibold text-ink">Message envoyé</h1>
                <p className="mt-2 text-[13.5px] leading-[21px] text-muted">La rédaction vous répondra à l'adresse indiquée.</p>
                <Link to="/profil" className="btn-send mt-7 w-[72%]">
                  Retour
                </Link>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col">
                <h1 className="text-center text-[22px] font-semibold text-ink">Nous contacter</h1>
                <p className="mx-auto mt-2 max-w-[270px] text-center text-[13px] leading-5 text-muted">
                  Une question, une erreur à signaler ou un partenariat ? La rédaction de SaoCheck vous répond.
                </p>

                <div role="radiogroup" aria-label="Motif de votre demande" className="mt-5 flex flex-wrap justify-center gap-1.5">
                  {MOTIFS.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={motif === key}
                      onClick={() => setMotif(key)}
                      className={`tap h-8 rounded-full border-0 px-3 text-[12px] font-semibold transition-colors ${motif === key ? "bg-brand text-white" : "bg-[#F0F1F5] text-gray-600"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <input className="soft-field mt-5" aria-label="Nom complet" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={150} placeholder="Nom complet" />
                <input className="soft-field mt-3" aria-label="Adresse e-mail" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="Adresse e-mail" />
                <textarea className="soft-field mt-3 min-h-[132px] resize-none" aria-label="Message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={10000} placeholder="Message" />

                {error && (
                  <p role="alert" className="mt-3 rounded-xl bg-brand-soft px-3.5 py-2.5 text-[12.5px] text-brand-dark">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={!ready} className="btn-send mt-5 w-[72%] self-center">
                  {state === "sending" ? (
                    <>
                      <Spinner /> Envoi
                    </>
                  ) : (
                    "Envoyer"
                  )}
                </button>
              </form>
            )}

            <div className="absolute inset-x-[84px] bottom-4 text-center text-[11px] leading-4 text-muted">
              <a href={`mailto:${contactInfo.email}`} className="block truncate font-semibold text-brand">
                {contactInfo.email}
              </a>
              <span className="line-clamp-2 block">{contactInfo.address.fr.join(" ")}</span>
            </div>
          </div>

          <SeatedReader className="pointer-events-none absolute -bottom-3 -left-5 h-[112px] w-auto" />
          <StandingWriter className="pointer-events-none absolute -right-4 -bottom-3 h-[172px] w-auto" />
        </div>

        <p className="mx-8 mt-7 text-center text-[11.5px] leading-[18px] text-muted">Vos informations servent uniquement à traiter votre demande.</p>
      </div>
    </Screen>
  );
}
