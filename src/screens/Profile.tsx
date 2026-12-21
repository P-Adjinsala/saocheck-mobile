import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@platform/context/AuthContext";
import Avatar from "../components/Avatar";
import { AwardIcon, BookmarkIcon, ChevronIcon, InfoIcon, LockIcon, LogoutIcon, MailIcon, PencilIcon, SendIcon, ShieldIcon } from "../components/icons";
import { DarkHeader, Screen, SectionLabel } from "../components/ui";
import { useProfile } from "../lib/profile";
import { usePreferences } from "../lib/store";

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[30px] w-[52px] flex-none rounded-full border-0 transition-colors ${checked ? "bg-brand" : "bg-[#D1D3D8]"}`}
    >
      <span className={`absolute top-[3px] h-6 w-6 rounded-full bg-white shadow transition-[left] ${checked ? "left-[25px]" : "left-[3px]"}`} />
    </button>
  );
}

/** Ligne de réglage (écran « Settings » de la maquette) : tuile de couleur, titre, détail, chevron. */
function Row({ to, color, icon, title, text }: { to: string; color: string; icon: ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="tap flex items-center gap-3.5 py-2.5">
      <span className={`tile h-11 w-11 ${color}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted">{text}</span>
      </span>
      <ChevronIcon size={18} className="text-muted" />
    </Link>
  );
}

/** Profil : activité sur ce téléphone, préférences, informations, espace équipe. */
export default function Profile() {
  const { status, user, logout } = useAuth();
  const [prefs, setPrefs] = usePreferences();
  const connected = status === "authenticated" && user;
  const profile = useProfile();

  return (
    <Screen tab="profil" label="Profil">
      <DarkHeader title="Profil" left={<span />} right={<span />}>
        <div className="flex flex-col items-center pb-1 text-center">
          <Link to="/profil/modifier" aria-label="Modifier le profil et la photo" className="tap relative">
            <Avatar src={profile.avatar} initials={profile.initials} size={84} className="shadow-lift" />
            <span className="absolute -right-1.5 -bottom-1.5 flex h-8 w-8 items-center justify-center rounded-xl border-[3px] border-header bg-brand text-white">
              <PencilIcon size={14} stroke={2.2} />
            </span>
          </Link>
          <p className="mt-3 text-[17px] font-semibold">{profile.name || "Lecteur de SaoCheck"}</p>
          <p className="text-xs text-white/60">{connected ? `${user.job_title || "Membre de l'équipe SaoCheck"}` : profile.email || "Vérifier avant de partager"}</p>
          <Link to="/profil/modifier" className="mt-2.5 inline-flex h-8 items-center rounded-xl bg-white/10 px-3 text-xs font-semibold text-white">
            Modifier le profil
          </Link>
        </div>
      </DarkHeader>

      <div className="flex flex-col gap-2 px-5 pt-1 pb-8">
        <SectionLabel>Mon activité</SectionLabel>
        <Row to="/signalements" color="bg-tile-red" icon={<SendIcon size={20} />} title="Mes signalements" text="Informations envoyées à la rédaction" />
        <Row to="/enregistrees" color="bg-tile-dark" icon={<BookmarkIcon size={20} />} title="Enregistrées" text="Vérifications gardées pour plus tard" />
        <Row to="/attestations" color="bg-tile-gray" icon={<AwardIcon size={20} />} title="Attestations" text="Cours réussis et attestations PDF" />

        <div className="mt-3">
          <SectionLabel>Préférences</SectionLabel>
        </div>
        <div className="flex items-center gap-3.5 py-2.5">
          <span className="tile h-11 w-11 bg-tile-rose">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold">Économiser les données</span>
            <span className="block text-xs text-muted">Moins d'images sur le réseau mobile</span>
          </span>
          <Switch checked={prefs.dataSaver} onChange={(value) => setPrefs({ ...prefs, dataSaver: value })} label="Économiser les données" />
        </div>

        <div className="mt-3">
          <SectionLabel>Informations</SectionLabel>
        </div>
        <Row to="/a-propos" color="bg-coal" icon={<InfoIcon size={20} />} title="À propos de SaoCheck" text="Mission, valeurs, WenakLabs" />
        <Row to="/confidentialite" color="bg-coal" icon={<ShieldIcon size={20} />} title="Confidentialité" text="Ce qui reste sur votre téléphone" />
        <Row to="/contact" color="bg-coal" icon={<MailIcon size={20} />} title="Nous contacter" text="Rédaction, partenariats, erreurs" />
        <Row to="/diagnostic" color="bg-coal" icon={<InfoIcon size={20} />} title="Diagnostic de connexion" text="Tester l'accès au serveur SaoCheck" />

        <div className="mt-3">
          <SectionLabel>Équipe</SectionLabel>
        </div>
        <Row
          to={connected ? "/equipe/alertes" : "/equipe/connexion"}
          color="bg-brand"
          icon={<LockIcon size={20} />}
          title="Espace équipe"
          text={connected ? "Alertes de la veille et investigations" : "Connexion réservée à la rédaction"}
        />
        {connected && (
          <button type="button" onClick={logout} className="btn btn-soft mt-3 h-12 text-sm text-brand">
            <LogoutIcon size={18} /> Se déconnecter
          </button>
        )}

        <p className="mt-5 text-center text-xs text-muted">SaoCheck · une initiative de WenakLabs · version {__APP_VERSION__}</p>
      </div>
    </Screen>
  );
}
