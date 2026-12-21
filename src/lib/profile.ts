import { useEffect } from "react";
import { App as NativeApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useAuth } from "@platform/context/AuthContext";
import { api } from "@platform/services/api";
import { initialsOf, type User } from "@platform/types/user";
import { useStored } from "./store";

/*
 * Profil affiché dans l'application.
 * - Compte de l'équipe : les informations de la plateforme (/auth/me), relues à l'ouverture,
 *   au retour dans l'application et sur l'écran Profil ; les modifications repartent vers la plateforme.
 * - Lecteur sans compte : nom, e-mail et photo gardés sur ce téléphone, pour préremplir les formulaires.
 */

export type LocalProfile = { name: string; email: string; avatar: string };

export const useLocalProfile = () => useStored<LocalProfile>("profile", { name: "", email: "", avatar: "" });

export type ProfileView = { team: User | null; name: string; email: string; avatar: string; initials: string };

export function useProfile(): ProfileView {
  const { status, user } = useAuth();
  const [local] = useLocalProfile();
  const team = status === "authenticated" && user ? user : null;
  const name = team ? team.full_name : local.name;
  return {
    team,
    name,
    email: team ? team.email : local.email,
    avatar: (team ? team.avatar : local.avatar) ?? "",
    initials: name ? initialsOf(name) : "",
  };
}

/** Relit le compte de l'équipe sur la plateforme (les changements faits sur le site arrivent dans l'appli). */
export function useTeamProfileSync() {
  const { status, setUser } = useAuth();
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    const refresh = () => {
      api
        .get<User>("/auth/me")
        .then((me) => !cancelled && setUser(me))
        .catch(() => {
          /* hors ligne : on garde les informations connues */
        });
    };
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    const resume = Capacitor.isNativePlatform() ? NativeApp.addListener("resume", refresh) : null;
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void resume?.then((handle) => handle.remove());
    };
  }, [status, setUser]);
}
