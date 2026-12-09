/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
  readonly VITE_ENV: "dev" | "prod";
  readonly VITE_APP_NAME: string;
  readonly VITE_API_URL: string;
  /** package.json version, injected by vite.config.ts */
  readonly VITE_APP_VERSION: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
