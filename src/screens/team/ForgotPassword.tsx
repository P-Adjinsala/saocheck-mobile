import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "@platform/services/api";
import { CheckIcon, LockIcon } from "../../components/icons";
import { BackButton, Spinner } from "../../components/ui";
import { errorMessage } from "../../lib/format";

/** Mot de passe oublié : l'API envoie un lien si un compte actif correspond (réponse identique sinon). */
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const ready = /^\S+@\S+\.\S+$/.test(email.trim()) && state === "idle";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setState("sending");
    setError(null);
    try {
      await api.post("/auth/password/forgot", { email: email.trim() });
      setState("sent");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col px-5" style={{ paddingTop: "var(--top)", paddingBottom: "calc(var(--bottom) + 24px)" }}>
      <BackButton plain to="/equipe/connexion" />
      {state === "sent" ? (
        <div className="anim-rise mt-12 flex flex-col items-center text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F2EA] text-[#1E7A3E]">
            <CheckIcon size={36} stroke={2.4} />
          </span>
          <h1 className="mt-5 text-[22px] font-semibold">Vérifiez vos e-mails</h1>
          <p className="mt-2 text-sm leading-[21px] text-gray-600">Si un compte actif correspond à {email.trim()}, un lien pour choisir un nouveau mot de passe vient d'être envoyé.</p>
          <Link to="/equipe/connexion" className="btn btn-dark mt-8 w-full">
            Retour à la connexion
          </Link>
        </div>
      ) : (
        <>
          <span className="mt-6 flex h-16 w-16 items-center justify-center rounded-[22px] bg-brand-soft text-brand">
            <LockIcon size={26} />
          </span>
          <h1 className="mt-5 text-2xl font-semibold">Mot de passe oublié</h1>
          <p className="mt-1.5 text-sm leading-[21px] text-gray-600">Indiquez l'adresse e-mail de votre compte SaoCheck. Vous recevrez un lien pour choisir un nouveau mot de passe.</p>
          <label className="field mt-6">
            <span>Adresse e-mail</span>
            <input type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@exemple.com" />
          </label>
          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
              {error}
            </p>
          )}
          <button type="submit" disabled={!ready} className="btn btn-dark mt-auto w-full">
            {state === "sending" ? <Spinner /> : null} Envoyer le lien
          </button>
        </>
      )}
    </form>
  );
}
