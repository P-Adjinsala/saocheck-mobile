import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Capacitor } from "@capacitor/core";
import { api, isApiError, onUnauthorized, tokenStore } from "../services/api";
import { refreshStore } from "../services/session";
import { clearApiCache } from "../services/useApiQuery";
import type { User, UserRole } from "../types/user";
import { useLanguage } from "./LanguageContext";

/*
 * Session de l'équipe SaoCheck.
 *
 * Au chargement, un jeton enregistré est vérifié auprès de l'API (/auth/me) avant d'ouvrir le tableau de bord.
 * Un jeton refusé plus tard (expiré, compte désactivé) déconnecte l'utilisateur automatiquement.
 *
 * Application mobile : « Rester connecté » ouvre une session longue (30 jours, renouvelée à chaque usage).
 * Le jeton d'accès (1 heure) est renouvelé sans rien demander ; se déconnecter ferme la session côté serveur.
 */

type AuthStatus = "checking" | "authenticated" | "anonymous";

type LoginResponse = { access_token: string; token_type: string; refresh_token?: string | null; user: User };

const DEVICE = Capacitor.getPlatform() === "android" ? "Application Android" : "Application SaoCheck";

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string, remember: boolean) => Promise<User>;
  /** Crée un compte en attente : il ne peut pas se connecter avant sa validation par un administrateur. */
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
  /** Remplace le compte affiché après une modification du profil. */
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const { setLanguage } = useLanguage();
  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStore.get() || refreshStore.exists() ? "checking" : "anonymous",
  );

  const signOut = useCallback(() => {
    tokenStore.clear();
    clearApiCache();
    setUser(null);
    setStatus("anonymous");
  }, []);

  // Déconnexion demandée : la session longue est aussi fermée côté serveur (sans attendre sa réponse).
  const logout = useCallback(() => {
    void refreshStore.get().then((refreshToken) => {
      if (refreshToken) api.post("/auth/logout", { refresh_token: refreshToken }).catch(() => undefined);
      return refreshStore.clear();
    });
    signOut();
  }, [signOut]);

  // Jeton refusé par l'API pendant la session, même après tentative de renouvellement.
  useEffect(() => {
    onUnauthorized(signOut);
    return () => onUnauthorized(null);
  }, [signOut]);

  // Vérification du jeton enregistré.
  useEffect(() => {
    if (status !== "checking") return;
    const controller = new AbortController();
    api
      .get<User>("/auth/me", { signal: controller.signal })
      .then((me) => {
        setUser(me);
        setStatus("authenticated");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // Serveur injoignable : on garde le jeton pour réessayer plus tard, sans ouvrir l'accès.
        if (!isApiError(error, 0)) {
          tokenStore.clear();
          void refreshStore.clear();
        }
        setStatus("anonymous");
      });
    return () => controller.abort();
  }, [status]);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const response = await api.post<LoginResponse>("/auth/login", {
      email: email.trim(),
      password,
      ...(remember ? { remember: true, device: DEVICE } : {}),
    });
    if (response.refresh_token) {
      // Session longue : le jeton d'accès ne dure qu'une heure et reste hors du stockage durable.
      await refreshStore.set(response.refresh_token);
      tokenStore.set(response.access_token, false);
    } else {
      await refreshStore.clear();
      tokenStore.set(response.access_token, remember);
    }
    clearApiCache();
    setUser(response.user);
    setStatus("authenticated");
    // La langue choisie dans Paramètres suit le membre d'un appareil à l'autre.
    if (response.user.preferences?.language) setLanguage(response.user.preferences.language);
    return response.user;
  }, [setLanguage]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    await api.post("/auth/register", { full_name: fullName.trim(), email: email.trim(), password });
  }, []);

  const hasRole = useCallback((...roles: UserRole[]) => user !== null && roles.includes(user.role), [user]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout, hasRole, setUser }),
    [status, user, login, register, logout, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  return context;
}
