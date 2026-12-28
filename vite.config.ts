import { defineConfig } from "vite";
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  build: { manifest: true, rollupOptions: { input: "src/main.ts" } },
});
