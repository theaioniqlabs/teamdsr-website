import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const SKIP_DIRS = new Set(["node_modules", "dist", "TEMP", ".git", ".21st", ".vercel"]);

function collectHtmlInputs(dir = root, inputs = {}) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectHtmlInputs(path.join(dir, entry.name), inputs);
    } else if (entry.name === "index.html") {
      const full = path.join(dir, entry.name);
      const rel = path.relative(root, full).replaceAll(path.sep, "/");
      const key = rel === "index.html" ? "main" : rel.replace(/\/index\.html$/, "");
      inputs[key] = full;
    }
  }
  return inputs;
}

function copyFilteredDir(srcDir, destDir, shouldCopy) {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, destPath, shouldCopy);
    } else if (!shouldCopy || shouldCopy(entry.name, srcPath)) {
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyRuntimeStatic() {
  let outDir = path.resolve(root, "dist");
  return {
    name: "copy-runtime-static",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(root, config.build.outDir);
    },
    closeBundle() {
      copyFilteredDir(
        path.join(root, "components"),
        path.join(outDir, "components"),
        (name) => name.endsWith(".html") || name.endsWith(".css")
      );
      for (const subdir of ["img", "video", "logo", "geo"]) {
        copyFilteredDir(path.join(root, "assets", subdir), path.join(outDir, "assets", subdir));
      }
    },
  };
}

function safeFile(urlPath) {
  const file = path.resolve(root, urlPath.replace(/^[/\\]+/, "").replaceAll("/", path.sep));
  const rel = path.relative(root, file);
  if (rel.startsWith("..") || path.isAbsolute(rel) || !fs.existsSync(file)) return null;
  return file;
}

function staticMpa() {
  return {
    name: "static-mpa-partials",
    enforce: "pre",
    configureServer(server) {
      const handle = (req, res, next) => {
        const raw = req.url || "/";
        const [pathname, search = ""] = decodeURIComponent(raw).split("?");
        const query = search ? `?${search}` : "";

        if (pathname.startsWith("/components/") && pathname.endsWith(".html")) {
          const file = safeFile(pathname);
          if (file) {
            res.statusCode = 200;
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.setHeader("Cache-Control", "no-store");
            res.end(fs.readFileSync(file));
            return;
          }
        }

        if (
          pathname.startsWith("/@") ||
          pathname.startsWith("/src/") ||
          pathname.startsWith("/node_modules") ||
          path.extname(pathname)
        ) {
          return next();
        }

        const dir = pathname.endsWith("/") ? pathname : `${pathname}/`;
        if (safeFile(`${dir}index.html`)) {
          req.url = `${dir}index.html${query}`;
        }

        next();
      };
      server.middlewares.stack.unshift({ route: "", handle });
    },
  };
}

export default defineConfig({
  plugins: [staticMpa(), copyRuntimeStatic(), react(), tailwindcss()],
  appType: "mpa",
  build: {
    rollupOptions: {
      input: collectHtmlInputs(),
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(root, "src"),
    },
  },
  server: {
    port: 8080,
    strictPort: true,
  },
});
