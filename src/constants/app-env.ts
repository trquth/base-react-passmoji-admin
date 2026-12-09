export class AppEnv {
  static readonly API_URL: string = import.meta.env.VITE_API_URL ?? "/api";
}
