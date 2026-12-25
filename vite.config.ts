import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  // Relative paths make the app work both at the domain root and in a GitHub Pages repository subpath.
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  base: "/ninja-konversi/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
