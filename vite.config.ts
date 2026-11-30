import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

let outputDirectory: string;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "catalog-static-entry",
      apply: "build",
      configResolved(config) {
        outputDirectory = resolve(config.root, config.build.outDir);
      },
      closeBundle() {
        // Reuse the generated application shell for direct static-host access.
        // Header, intro bootstrap and asset references have a single source.
        const directory = resolve(outputDirectory, "catalogo");
        mkdirSync(directory, { recursive: true });
        copyFileSync(resolve(outputDirectory, "index.html"), resolve(directory, "index.html"));
      },
    },
  ],
});
