/// <reference types="vite/client" />
declare const __APP_VERSION__: string;
interface ImportMetaEnv {
  /** "1" runs the UI on the in-memory mock instead of the Passmoji API */
  readonly VITE_USE_MOCK?: string;
}
