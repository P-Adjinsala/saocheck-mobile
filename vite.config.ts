import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

/*
 * Application mobile SaoCheck, projet autonome.
 * Le code repris du site SaoCheck est dans src/platform, importé par l'alias « @platform ».
 *
 * En développement (http://localhost:5174), les appels à /api sont relayés vers l'API choisie par API_TARGET :
 * l'API en ligne de SaoCheck par défaut, ou une API lancée sur l'ordinateur (http://127.0.0.1:8000).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.API_TARGET || "https://saocheck-api.onrender.com";
  const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };
  return {
    plugins: [react(), tailwindcss()],
    define: { __APP_VERSION__: JSON.stringify(version) },
    resolve: {
      alias: { "@platform": fileURLToPath(new URL("./src/platform", import.meta.url)) },
    },
    server: {
      port: 5174,
      proxy: { "/api": { target: apiTarget, changeOrigin: true, secure: true } },
    },
    preview: {
      port: 5174,
      proxy: { "/api": { target: apiTarget, changeOrigin: true, secure: true } },
    },
    build: { target: "es2022", chunkSizeWarningLimit: 1200 },
  };
});
