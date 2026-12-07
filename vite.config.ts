/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// API local para o proxy de dev (pode ser trocada com API_DEV_TARGET)
const API_DEV_TARGET = process.env.API_DEV_TARGET ?? "http://localhost:3000";

/**
 * Adiciona uma Content Security Policy ao index.html do build.
 * Como o token fica no localStorage, limitar de onde scripts podem vir
 * reduz o impacto de um eventual XSS. Só no build: o dev server do Vite
 * injeta scripts inline que a política bloquearia.
 */
function contentSecurityPolicy(apiUrl: string | undefined): Plugin {
  const apiOrigin = apiUrl?.startsWith("http") ? new URL(apiUrl).origin : "";
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    `connect-src 'self' ${apiOrigin}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy },
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiProxy = {
    "/api": {
      target: API_DEV_TARGET,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, ""),
    },
  };

  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(env.VITE_API_URL)],
    // Em dev, /api é repassado para a API local: dispensa CORS
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      css: false,
    },
  };
});
