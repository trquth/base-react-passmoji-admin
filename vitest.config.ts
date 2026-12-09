import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "~/shadcn": path.resolve(import.meta.dirname, "./src/components/common/shadcn"),
      "~": path.resolve(import.meta.dirname, "./src"),
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    // Playwright owns e2e/
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
