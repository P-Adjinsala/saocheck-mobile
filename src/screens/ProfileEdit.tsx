import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@platform/context/AuthContext";
import { api } from "@platform/services/api";
import { PROFILE_LIMITS, type User } from "@platform/types/user";
import Avatar from "../components/Avatar";
import { useToast } from "../components/Toast";
import { CameraIcon, CheckIcon } from "../components/icons";
import { Header, Screen, Spinner } from "../components/ui";
import { resizeAvatar } from "../lib/avatar";
import { errorMessage, formatDateTime } from "../lib/format";
import { useLocalProfile, useProfile } from "../lib/profile";

const ROLE_LABELS: Record<string, string> = {
  administrator: "Administrateur",
  seniorFactChecker: "Rédacteur en chef",
  mediaEditor: "Éditeur",
  analyst: "Fact-checker",
};

type TeamDraft = { full_name: string; phone: string; organization: string; job_title: string; bio: string; avatar: string };
const draftOf = (user: User): TeamDraft => ({
  full_name: user.full_name,
  phone: user.phone ?? "",
  organization: user.organization ?? "",
  job_title: user.job_title ?? "",
  bio: user.bio ?? "",
  avatar: user.avatar ?? "",
});

/** Photo : choisir (galerie ou appareil photo) ou retirer. */
function PhotoPicker({ avatar, initials, onChange, busy }: { avatar: string; initials: string; onChange: (value: string) => void; busy: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [reading, setReading] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Choisissez une image");
    setReading(true);
    try {
      onChange(await resizeAvatar(file));
    } catch {
      toast("Cette photo n'a pas pu être lue");
    } finally {
      setReading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-center">
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label="Changer la photo" className="tap relative border-0 bg-transparent p-0">
        <Avatar src={avatar} initials={initials} size={112} className="shadow-lift" />
        <span className="absolute -right-1.5 -bottom-1.5 flex h-10 w-10 items-center justify-center rounded-[14px] border-[3px] border-page bg-brand text-white">
          {reading ? <Spinner className="h-4 w-4" /> : <CameraIcon size={18} />}
        </span>
      </button>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="tap h-9 rounded-xl border-0 bg-white px-3.5 text-[13px] font-semibold shadow-card">
          Changer la photo
        </button>
        {avatar && (
          <button type="button" onClick={() => onChange("")} disabled={busy} className="tap h-9 rounded-xl border-0 bg-transparent px-3 text-[13px] font-semibold text-brand">
            Retirer
          </button>
        )}
      </div>
    </div>
  );
}

/** Compte de l'équipe : informations de la plateforme, modifiées sur la plateforme. */
function TeamProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<TeamDraft>(() => draftOf(user));
  const [base, setBase] = useState<TeamDraft>(() => draftOf(user));
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const touched = JSON.stringify(draft) !== JSON.stringify(base);

  // Synchronisation à l'ouverture : la version de la plateforme fait foi tant que rien n'a été modifié ici.
  useEffect(() => {
    let cancelled = false;
    api
      .get<User>("/auth/me")
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setBase(draftOf(me));
        setDraft((current) => (JSON.stringify(current) === JSON.stringify(draftOf(user)) ? draftOf(me) : current));
        setSyncedAt(new Date().toISOString());
      })
      .catch(() => {
        /* hors ligne : informations connues */
      })
      .finally(() => !cancelled && setSyncing(false));
    return () => {
      cancelled = true;
    };
    // Une seule synchronisation à l'ouverture de l'écran.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field: keyof TeamDraft) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));
  const nameOk = draft.full_name.trim().length >= PROFILE_LIMITS.fullNameMin;

  async function save() {
    if (!touched || !nameOk) return;
    setSaving(true);
    setError(null);
    const changes = Object.fromEntries(Object.entries(draft).filter(([key, value]) => value !== base[key as keyof TeamDraft]));
    try {
      const updated = await api.patch<User>("/auth/me", changes);
      setUser(updated);
      setBase(draftOf(updated));
      setDraft(draftOf(updated));
      toast("Profil enregistré sur la plateforme");
      navigate("/profil");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const field = (key: keyof TeamDraft, label: string, max: number, type = "text", auto?: string) => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={draft[key]} maxLength={max} autoComplete={auto} onChange={(e) => set(key)(e.target.value)} />
    </label>
  );

  return (
    <Screen
      label="Modifier le profil"
      footer={
        <div className="flex-none bg-page px-5 pt-2" style={{ paddingBottom: "calc(var(--bottom) + 14px)" }}>
          <button type="button" onClick={save} disabled={!touched || !nameOk || saving} className="btn btn-red w-full">
            {saving ? <Spinner /> : <CheckIcon size={18} stroke={2.4} />} Enregistrer
          </button>
        </div>
      }
    >
      <Header title="Modifier le profil" back="/profil" />
      <div className="flex flex-col gap-3 px-5 pt-2 pb-6">
        <PhotoPicker avatar={draft.avatar} initials={draft.full_name ? draft.full_name.slice(0, 2).toUpperCase() : ""} onChange={set("avatar")} busy={saving} />
        <p className="mt-1 flex items-center justify-center gap-2 text-center text-xs text-muted">
          {syncing ? (
            <>
              <Spinner className="h-3.5 w-3.5" /> Synchronisation avec la plateforme…
            </>
          ) : syncedAt ? (
            `Synchronisé avec la plateforme le ${formatDateTime(syncedAt)}`
          ) : (
            "Hors ligne : dernières informations connues"
          )}
        </p>
        {field("full_name", "Nom complet", PROFILE_LIMITS.fullName, "text", "name")}
        {!nameOk && <p className="-mt-1 text-xs text-brand">Le nom doit compter au moins {PROFILE_LIMITS.fullNameMin} caractères.</p>}
        {field("job_title", "Fonction", PROFILE_LIMITS.jobTitle, "text", "organization-title")}
        {field("organization", "Organisation", PROFILE_LIMITS.organization, "text", "organization")}
        {field("phone", "Téléphone", PROFILE_LIMITS.phone, "tel", "tel")}
        <label className="field">
          <span>Présentation</span>
          <textarea rows={3} value={draft.bio} maxLength={PROFILE_LIMITS.bio} onChange={(e) => set("bio")(e.target.value)} />
        </label>
        <div className="card px-4 py-1">
          <div className="flex justify-between gap-3 border-b border-[#F0F0F2] py-3 text-[13.5px]">
            <span className="text-muted">E-mail</span>
            <span className="truncate font-semibold">{user.email}</span>
          </div>
          <div className="flex justify-between gap-3 py-3 text-[13.5px]">
            <span className="text-muted">Rôle</span>
            <span className="font-semibold">{ROLE_LABELS[user.role] ?? user.role}</span>
          </div>
        </div>
        <p className="px-1 text-xs leading-[18px] text-muted">
          Ce sont les informations de votre compte SaoCheck : elles sont modifiées aussi sur la plateforme. L'e-mail et le rôle sont gérés par l'administration.
        </p>
        {error && (
          <p role="alert" className="rounded-2xl bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand-dark">
            {error}
          </p>
        )}
      </div>
    </Screen>
  );
}

/** Lecteur sans compte : profil gardé sur ce téléphone. */
function LocalProfileForm() {
  const [profile, setProfile] = useLocalProfile();
  const [draft, setDraft] = useState(profile);
  const toast = useToast();
  const navigate = useNavigate();
  const touched = JSON.stringify(draft) !== JSON.stringify(profile);
  const emailOk = !draft.email.trim() || /^\S+@\S+\.\S+$/.test(draft.email.trim());

  return (
    <Screen
      label="Modifier le profil"
      footer={
        <div className="flex-none bg-page px-5 pt-2" style={{ paddingBottom: "calc(var(--bottom) + 14px)" }}>
          <button
            type="button"
            disabled={!touched || !emailOk}
            onClick={() => {
              setProfile({ name: draft.name.trim(), email: draft.email.trim(), avatar: draft.avatar });
              toast("Profil enregistré");
              navigate("/profil");
            }}
            className="btn btn-red w-full"
          >
            <CheckIcon size={18} stroke={2.4} /> Enregistrer
          </button>
        </div>
      }
    >
      <Header title="Modifier le profil" back="/profil" />
      <div className="flex flex-col gap-3 px-5 pt-2 pb-6">
        <PhotoPicker avatar={draft.avatar} initials={draft.name.trim() ? draft.name.trim().slice(0, 2).toUpperCase() : ""} onChange={(avatar) => setDraft({ ...draft, avatar })} busy={false} />
        <label className="field mt-2">
          <span>Votre nom</span>
          <input value={draft.name} maxLength={PROFILE_LIMITS.fullName} autoComplete="name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Facultatif" />
        </label>
        <label className="field">
          <span>Adresse e-mail</span>
          <input type="email" inputMode="email" value={draft.email} autoComplete="email" onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="Facultatif" />
        </label>
        {!emailOk && <p className="-mt-1 text-xs text-brand">Adresse e-mail incomplète.</p>}
        <p className="px-1 text-xs leading-[18px] text-muted">
          Gardé sur ce téléphone seulement. Votre nom et votre e-mail préremplissent les envois à la rédaction, les messages de contact et les attestations.
        </p>
        <Link to="/equipe/connexion" className="card tap flex items-center justify-between px-4 py-3.5 text-[13.5px]">
          <span>
            <span className="block font-semibold">Membre de la rédaction ?</span>
            <span className="block text-xs text-muted">Connectez-vous pour retrouver votre profil de la plateforme</span>
          </span>
          <span className="font-semibold text-brand">Se connecter</span>
        </Link>
      </div>
    </Screen>
  );
}

export default function ProfileEdit() {
  const { team } = useProfile();
  return team ? <TeamProfileForm user={team} /> : <LocalProfileForm />;
}
