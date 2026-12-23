import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import cssLlano from "./scripts/css-llano.mjs";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: "spa",
  base: "./",
  publicDir: r("./public"),
  resolve: {
    alias: [
      { find: "@/lib/faro/api", replacement: r("./src/spa/api.ts") },
      { find: "@/lib/auth/gates", replacement: r("./src/spa/gates.tsx") },
      { find: "@", replacement: r("./src") },
    ],
  },
  plugins: [tailwindcss(), viteReact(), cssLlano()],
  build: { outDir: "../dist", emptyOutDir: true, assetsDir: "", chunkSizeWarningLimit: 4000 },
});
