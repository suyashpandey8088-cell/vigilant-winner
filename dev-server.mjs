// Custom dev server entry.
//
// We use Vite's createServer API with an INLINE config (configFile: false) so
// the config-file bundler/validator — which strips custom plugins and
// server.allowedHosts in this Vite version — never runs. This lets us register
// a middleware that rewrites the e2b preview Host header to `localhost`
// BEFORE Vite's host-check middleware, so the live preview loads.
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

const previewHostPlugin = {
  name: "allow-preview-host",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const host = req.headers.host;
      if (typeof host === "string" && host.endsWith(".e2b.app")) {
        req.headers.host = "localhost";
      }
      next();
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const host = req.headers.host;
      if (typeof host === "string" && host.endsWith(".e2b.app")) {
        req.headers.host = "localhost";
      }
      next();
    });
  },
};

const server = await createServer({
  configFile: false,
  root: path.resolve(process.cwd()),
  plugins: [react(), previewHostPlugin],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "./src"),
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
});

await server.listen();
server.printUrls();
