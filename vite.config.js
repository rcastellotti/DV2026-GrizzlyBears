import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";

const base = process.env.VITE_BASE || "/";

function gitCommit() {
  if (process.env.VITE_COMMIT) return process.env.VITE_COMMIT.trim();

  try {
    return execSync("git rev-parse --short HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "dev";
  }
}

export default defineConfig({
  base,
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    allowedHosts: ["local.rcastellotti.dev"],
    port: 9172,
    strictPort: true,
  },
  define: {
    __COMMIT__: JSON.stringify(gitCommit()),
    __REPO__: JSON.stringify(
      process.env.VITE_REPO_URL ||
        "https://github.com/rcastellotti/DV2026-GrizzlyBears",
    ),
  },
  plugins: [preact(), tailwindcss()],
});
