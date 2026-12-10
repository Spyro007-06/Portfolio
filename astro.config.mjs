import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE_ORIGIN = "https://tharunblportfolio.netlify.app";

// Writes dist/bundle-sizes.json for scripts/check-bundle.ts (client build only).
function bundleSizes() {
  return {
    name: "bundle-sizes",
    writeBundle(options, bundle) {
      if (this.environment && this.environment.name !== "client") return;
      const chunks = Object.values(bundle)
        .filter((c) => c.type === "chunk")
        .map((c) => ({ fileName: c.fileName, facadeModuleId: c.facadeModuleId, isDynamicEntry: c.isDynamicEntry, imports: c.imports }));
      if (!chunks.length) return;
      const out = options.dir ?? join(process.cwd(), "dist");
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, "bundle-sizes.json"), JSON.stringify(chunks, null, 2));
    },
  };
}

export default defineConfig({
  site: SITE_ORIGIN,
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 }, plugins: [bundleSizes()] },
});
