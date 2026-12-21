import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@platform/context/AuthContext";
import logo from "../../assets/logo-white.png";
import { EyeIcon, EyeOffIcon, MailIcon } from "../../components/icons";
import { BackButton, Spinner } from "../../components/ui";
import { errorMessage } from "../../lib/format";

/** Connexion de l'équipe : même compte que le tableau de bord. En-tête en vague, champs en pilule. */
export default function Login() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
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
      // « Rester connecté » : session longue (30 jours, renouvelés à chaque usage) jusqu'à la déconnexion.
      await login(email, password, remember);
      navigate("/equipe/alertes", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col overflow-y-auto bg-white" style={{ paddingBottom: "calc(var(--bottom) + 22px)" }}>
      <div className="wave-hero px-6 pb-[92px]" style={{ paddingTop: "var(--top)" }}>
        <div className="-ml-2">
          <BackButton light />
        </div>
        <img src={logo} alt="SaoCheck" className="anim-fade mt-3 h-10 w-auto" />
        <h1 className="anim-rise mt-6 text-[27px] leading-tight font-semibold tracking-[0.04em] uppercase">Bon retour</h1>
        <p className="anim-rise mt-1.5 max-w-[290px] text-[13.5px] leading-5 text-white/80">
          Espace équipe : alertes de la veille et investigations de la rédaction.
        </p>
        <svg className="wave" viewBox="0 0 390 92" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 C 70 6, 150 8, 215 38 S 340 78, 390 30 L390 92 L0 92 Z" fill="#fff" opacity="0.28" />
          <path d="M0 62 C 80 22, 165 30, 230 58 S 345 90, 390 52 L390 92 L0 92 Z" fill="#fff" />
        </svg>
      </div>

      <div className="flex flex-1 flex-col px-7 pt-2">
        <label className="pill-field">
          <span>Adresse e-mail</span>
          <span className="flex items-center gap-2">
            <input type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@exemple.com" />
            <MailIcon size={18} className="flex-none text-[#c9a1a5]" />
          </span>
        </label>

        <label className="pill-field mt-4">
          <span>Mot de passe</span>
          <span className="flex items-center gap-2">
            <input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" />
            <button
              type="button"
              aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              aria-pressed={show}
              onClick={() => setShow(!show)}
              className="-mr-1.5 flex h-8 w-8 flex-none items-center justify-center rounded-full border-0 bg-transparent text-[#b88b90]"
            >
              {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          </span>
        </label>

        <div className="mt-4 flex items-center justify-between gap-3 px-1">
          <button
            type="button"
            role="switch"
            aria-checked={remember}
            onClick={() => setRemember(!remember)}
            className="flex items-center gap-2.5 border-0 bg-transparent p-0 text-[12.5px] text-gray-600"
          >
            <span className={`relative h-[18px] w-8 flex-none rounded-full transition-colors ${remember ? "bg-brand" : "bg-[#D1D3D8]"}`}>
              <span className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow transition-[left] ${remember ? "left-[16px]" : "left-[2px]"}`} />
            </span>
            Rester connecté
          </button>
          <Link to="/equipe/mot-de-passe" className="text-[12.5px] font-semibold text-brand">
            Mot de passe oublié ?
          </Link>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
            {error}
          </p>
        )}

        <button type="submit" disabled={!ready} className="btn-grad mt-8 w-[64%] self-center">
          {busy ? <Spinner /> : null} Se connecter
        </button>

        <p className="mt-auto pt-8 text-center text-[11.5px] leading-[18px] text-muted">
          {remember
            ? "Vous restez connecté sur ce téléphone jusqu'à la déconnexion (30 jours sans ouverture au plus)."
            : "La session se fermera quand vous quitterez l'application."}
          <br />
          Les comptes sont créés par l'administrateur de SaoCheck.
        </p>
      </div>
    </form>
  );
}
