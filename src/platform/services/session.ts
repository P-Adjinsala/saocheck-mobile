import { SecureStorage } from "@capgo/capacitor-secure-storage";

/*
 * Session longue de l'équipe (application mobile).
 *
 * Le jeton de renouvellement (30 jours, remplacé à chaque usage) est rangé dans le stockage chiffré
 * d'Android (Keystore) : jamais dans le stockage du navigateur. Seul un repère sans valeur secrète
 * (« une session existe ») reste dans le stockage local, pour savoir au démarrage s'il faut la rouvrir.
 * Dans le navigateur de développement, le plugin se replie sur le stockage local.
 */

const KEY = "saocheck.refresh";
const FLAG = "saocheck.session";

function setFlag(on: boolean) {
  try {
    if (on) window.localStorage.setItem(FLAG, "1");
    else window.localStorage.removeItem(FLAG);
  } catch {
    // Stockage indisponible : la session ne survivra pas au redémarrage.
  }
}

export const refreshStore = {
  /** Vrai si une session longue a été ouverte sur cet appareil (sans lire le jeton). */
  exists(): boolean {
    try {
      return window.localStorage.getItem(FLAG) === "1";
    } catch {
      return false;
    }
  },
  async get(): Promise<string | null> {
    try {
      const { value } = await SecureStorage.get({ key: KEY });
      return value || null;
    } catch {
      return null;
    }
  },
  async set(token: string): Promise<void> {
    try {
      await SecureStorage.set({ key: KEY, value: token });
      setFlag(true);
    } catch {
      setFlag(false);
    }
  },
  async clear(): Promise<void> {
    setFlag(false);
    try {
      await SecureStorage.remove({ key: KEY });
    } catch {
      // Rien à effacer.
    }
  },
};
