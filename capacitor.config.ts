import type { CapacitorConfig } from "@capacitor/cli";

/*
 * Emballage Android de l'application (Capacitor).
 * L'application est servie depuis https://localhost à l'intérieur du téléphone :
 * l'API doit accepter cette origine (CORS_ORIGINS) et VITE_API_BASE_URL doit être une adresse complète.
 */
const config: CapacitorConfig = {
  appId: "org.saocheck.app",
  appName: "SaoCheck",
  webDir: "dist",
  server: { androidScheme: "https" },
  android: { allowMixedContent: false },
};

export default config;
