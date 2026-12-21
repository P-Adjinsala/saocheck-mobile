import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@platform/context/AuthContext";
import logo from "../../assets/logo-full.png";
import { EyeIcon, EyeOffIcon } from "../../components/icons";
import { BackButton, Spinner } from "../../components/ui";
import { errorMessage } from "../../lib/format";

/** Connexion de l'équipe : même compte que le tableau de bord. */
export default function Login() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length > 0 && !busy;

  if (status === "authenticated") return <Navigate to="/equipe/alertes" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      // Session longue : 30 jours sur ce téléphone, renouvelés à chaque usage, jusqu'à la déconnexion.
      await login(email, password, true);
      navigate("/equipe/alertes", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col overflow-y-auto px-5" style={{ paddingTop: "var(--top)", paddingBottom: "calc(var(--bottom) + 24px)" }}>
      <BackButton plain />
      <img src={logo} alt="SaoCheck" className="mt-8 h-16 w-auto self-start" />
      <h1 className="mt-6 text-[26px] font-semibold">Espace équipe</h1>
      <p className="mt-1.5 text-sm leading-[21px] text-gray-600">Connectez-vous avec votre compte SaoCheck pour suivre les alertes de la veille et les investigations.</p>
      <label className="field mt-6">
        <span>Adresse e-mail</span>
        <input type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@exemple.com" />
      </label>
      <div className="field mt-3 flex items-end gap-2">
        <label className="flex-1">
          <span className="block text-xs font-semibold text-muted">Mot de passe</span>
          <input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" />
        </label>
        <button type="button" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={show} onClick={() => setShow(!show)} className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-muted">
          {show ? <EyeOffIcon size={19} /> : <EyeIcon size={19} />}
        </button>
      </div>
      <Link to="/equipe/mot-de-passe" className="mt-3 self-end text-[13px] font-semibold text-brand">
        Mot de passe oublié ?
      </Link>
      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
          {error}
        </p>
      )}
      <button type="submit" disabled={!ready} className="btn btn-dark mt-auto w-full">
        {busy ? <Spinner /> : null} Se connecter
      </button>
      <p className="mt-3 text-center text-xs text-muted">
        Vous restez connecté sur ce téléphone jusqu'à la déconnexion (30 jours sans ouverture au plus).
        <br />
        Les comptes sont créés par l'administrateur de SaoCheck.
      </p>
    </form>
  );
}
