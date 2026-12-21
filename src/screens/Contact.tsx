import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { contactInfo } from "@platform/data/contactInfo";
import { api } from "@platform/services/api";
import { CheckIcon } from "../components/icons";
import { Header, Screen, Spinner } from "../components/ui";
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
      <Header title="Nous contacter" back="/profil" />
      {state === "sent" ? (
        <div className="anim-rise flex flex-col items-center px-8 pt-16 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F2EA] text-[#1E7A3E]">
            <CheckIcon size={36} stroke={2.4} />
          </span>
          <h2 className="mt-5 text-xl font-semibold">Message envoyé</h2>
          <p className="mt-2 text-sm leading-[21px] text-gray-600">La rédaction vous répondra à l'adresse indiquée.</p>
          <Link to="/profil" className="btn btn-dark mt-7 w-full">
            Retour au profil
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
          <div className="card px-4">
            <div className="flex justify-between gap-3 border-b border-[#F0F0F2] py-3 text-[13.5px]">
              <span className="text-muted">E-mail</span>
              <a href={`mailto:${contactInfo.email}`} className="font-semibold text-brand">
                {contactInfo.email}
              </a>
            </div>
            <div className="flex justify-between gap-3 py-3 text-[13.5px]">
              <span className="text-muted">Adresse</span>
              <span className="text-right font-semibold">{contactInfo.address.fr.join(" ")}</span>
            </div>
          </div>
          <fieldset>
            <legend className="text-[13px] font-semibold">Motif de votre demande</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {MOTIFS.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={motif === key} onClick={() => setMotif(key)} className={`tap h-9 rounded-xl border-0 px-3.5 text-[13px] font-semibold ${motif === key ? "bg-coal text-white" : "bg-white text-gray-700 shadow-card"}`}>
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span>Nom complet</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={150} placeholder="Votre nom" />
          </label>
          <label className="field">
            <span>Adresse e-mail</span>
            <input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="Votre adresse e-mail" />
          </label>
          <label className="field">
            <span>Message</span>
            <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={10000} placeholder="Écrivez votre message ici…" />
          </label>
          <p className="text-xs text-muted">Vos informations servent uniquement à traiter votre demande.</p>
          {error && (
            <p role="alert" className="rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
              {error}
            </p>
          )}
          <button type="submit" disabled={!ready} className="btn btn-dark w-full">
            {state === "sending" ? (
              <>
                <Spinner /> Envoi…
              </>
            ) : (
              "Envoyer"
            )}
          </button>
        </form>
      )}
    </Screen>
  );
}
