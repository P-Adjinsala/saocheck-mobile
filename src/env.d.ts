/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Adresse publique du site pour les liens partagés (ex. « https://www.saocheck.org »). */
  readonly VITE_SITE_URL?: string;
}

/** Version de l'application (package.json), fixée au build. */
declare const __APP_VERSION__: string;
