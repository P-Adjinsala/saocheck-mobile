import type { CapacitorConfig } from "@capacitor/cli";

/*
 * Emballage Android de l'application (Capacitor).
 * L'application est servie depuis https://localhost à l'intérieur du téléphone ; VITE_API_BASE_URL doit être
 * une adresse complète. Les appels à l'API passent par la couche réseau d'Android (CapacitorHttp) et non par
 * le navigateur intégré : le serveur n'a donc rien à autoriser pour l'application (pas de CORS_ORIGINS à régler),
 * que l'API soit sur Render, chez WenakLabs ou ailleurs.
 */
const config: CapacitorConfig = {
  appId: "org.saocheck.app",
  appName: "SaoCheck",
  webDir: "dist",
  server: { androidScheme: "https" },
  android: { allowMixedContent: false },
  plugins: {
    CapacitorHttp: { enabled: true },
  },
};

export default config;
