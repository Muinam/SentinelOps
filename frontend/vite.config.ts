// vite.config.ts
// Is file ka kaam: Vite (dev server aur build) ki settings. Tests ki settings alag file (vitest.config.ts) me hain.
// Dev me "/api/..." ki requests backend par proxy hoti hain, isliye browser ko CORS ka masla nahi aata.

import { defineConfig, loadEnv } from "vite"; // defineConfig - config helper, loadEnv - .env files padhne ke liye
import react from "@vitejs/plugin-react"; // React (JSX) ko compile karne wala plugin

export default defineConfig(({ mode }) => {
  // .env files ke variables padho ("." = abhi ka folder)
  const env = loadEnv(mode, ".", "");
  // Backend API ka address jahan dev server requests bhejega (default: local API)
  const apiTarget = env.VITE_DEV_API_TARGET || "http://127.0.0.1:8000";

  return {
    // React plugin chalu
    plugins: [react()],
    server: {
      // Dev server ka port
      port: 5173,
      proxy: {
        // "/api/incidents" -> "http://127.0.0.1:8000/incidents" ("/api" hata kar)
        "/api": {
          target: apiTarget, // Kahan bhejni hain
          changeOrigin: true, // Host header target ke hisab se
          rewrite: (path: string) => path.replace(/^\/api/, ""), // "/api" prefix hatao
        },
      },
    },
  };
});
