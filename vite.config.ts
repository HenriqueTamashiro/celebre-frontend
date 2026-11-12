import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // loadEnv lê .env, .env.local etc. O prefixo '' carrega todas as variáveis (não só VITE_*).
  const env = loadEnv(mode, process.cwd(), "");
  const apiProxyTarget = env.API_PROXY_TARGET ?? "http://localhost:3000";

  return {
    plugins: [react()],
    server: {
      port: Number(env.PORT ?? 5173),
      /**
       * Em desenvolvimento, o navegador chama "/api/celebrations" na própria origem do Vite,
       * e o Vite repassa para o backend como "/celebrations" — sem problemas de CORS.
       */
      proxy: {
        "/api": {
          target: apiProxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
