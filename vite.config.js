// Vite builds the React site into ./dist, which Cloudflare Pages serves.
// `npm run dev` runs a fast local server that updates as you save.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 },
  build: { outDir: "dist", sourcemap: false }
});
