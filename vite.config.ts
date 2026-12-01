import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// Build/preview config. The dev server runs via dev-server.mjs (Vite createServer
// API) so it can register a preview-host middleware; this file is used by
// `vite build`.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          charts: ["recharts"],
          motion: ["framer-motion"],
        },
      },
    },
  },
});
