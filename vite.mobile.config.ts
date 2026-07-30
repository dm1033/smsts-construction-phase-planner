import path from "node:path";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Static SPA build for Capacitor (Android APK / iOS).
 * base: './' so assets resolve under file:// and capacitor://.
 */
export default defineConfig({
  plugins: [tailwindcss(), viteReact()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  root: path.resolve(__dirname, "mobile"),
  publicDir: path.resolve(__dirname, "public"),
  base: "./",
  server: {
    host: "0.0.0.0",
    port: 8081,
  },
  build: {
    outDir: path.resolve(__dirname, "mobile-www"),
    emptyOutDir: true,
    sourcemap: false,
    reportCompressedSize: false,
    target: "es2020",
    assetsInlineLimit: 4096,
  },
  esbuild: {
    legalComments: "none",
  },
});
