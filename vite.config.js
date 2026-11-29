import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolveRequest } from "./scripts/resolve-request.js";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

function vercelPreviewRouting() {
  const config = JSON.parse(fs.readFileSync(path.join(projectRoot, "vercel.json"), "utf8"));
  const dist = path.join(projectRoot, "dist");

  return {
    name: "vercel-preview-routing",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const pathname = decodeURIComponent(url.pathname);
        const resolved = resolveRequest(pathname, config);

        if (resolved.type === "redirect") {
          res.statusCode = resolved.status;
          res.setHeader("Location", `${resolved.location}${url.search}`);
          res.end();
          return;
        }

        if (resolved.type !== "rewrite") return next();

        const relative = resolved.destination.replace(/^\/+/, "");
        const filePath = path.resolve(dist, relative);
        if (!filePath.startsWith(`${path.resolve(dist)}${path.sep}`)) return next();
        if (!fs.existsSync(filePath)) return next();

        const body = fs.readFileSync(filePath);
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Content-Length", body.length);
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        res.end(body);
      });
    },
  };
}

export default defineConfig({
  appType: "spa",
  plugins: [react(), tailwindcss(), vercelPreviewRouting()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
