import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";
import path from "node:path";
import { readFileSync } from "node:fs";

// Shown in Settings → About; the release script sets it in package.json
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

// See https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr({
      svgrOptions: {
        // Monochrome icons follow the text color; multi-color brand marks keep their fills
        replaceAttrValues: {
          "#000": "currentColor",
          "#000000": "currentColor",
        },
      },
    }),
  ],
  // /api goes to the Passmoji API (default port 3000); override with VITE_API_PROXY
  server: { proxy: { "/api": { target: process.env.VITE_API_PROXY ?? "http://localhost:3000", changeOrigin: true } } },
  // `vite preview` (the smoke run) calls the real API through the same proxy, so CORS_ORIGINS needs no change
  preview: { proxy: { "/api": { target: process.env.VITE_API_PROXY ?? "http://localhost:3000", changeOrigin: true } } },
  define: {
    "import.meta.env.VITE_APP_VERSION": JSON.stringify(version),
  },
  resolve: {
    alias: {
      "~/shadcn": path.resolve(import.meta.dirname, "./src/components/common/shadcn"),
      "~": path.resolve(import.meta.dirname, "./src"),
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router"],
          ui: ["radix-ui", "sonner", "lucide-react"],
        },
      },
    },
  },
  esbuild: {
    pure: ["console.log"],
  },
});
