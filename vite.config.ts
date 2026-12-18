import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        ui: path.resolve(__dirname, "src/ui/index.ts"),
      },
      name: "McSchematicRenderer",
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: (id) =>
        /^(three|react|react-dom|@jason1258t\/mc-structure-tools)(\/|$)/.test(
          id,
        ),
    },
    sourcemap: true,
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      "@/": path.resolve(__dirname, "src/"),
    },
  },
});
