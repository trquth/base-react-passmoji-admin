import type { IAppRepository } from "~/repositories/types/repositories";
import type { AppModel, AppPlatform, AppScope, NewAppInput } from "~/models/apps/app.model";

const BLOCKED_SCHEMES = ["http", "javascript", "data", "file", "vbscript", "about"];
export const UNSAFE_REDIRECT = "Use an https:// address or the app's own scheme. Plain http:// is not safe.";

export class AppService {
  constructor(private readonly apps: IAppRepository) {}

  /** https://<host>… or the app's own scheme (dicto://…); stricter than the API, which lets javascript:// and file:/// through */
  static validateRedirect(uri: string): string | null {
    const m = /^([a-z][a-z0-9+.-]*):\/\/(\S+)$/i.exec(uri.trim());
    if (!m) return UNSAFE_REDIRECT;
    const scheme = m[1].toLowerCase();
    if (BLOCKED_SCHEMES.includes(scheme)) return UNSAFE_REDIRECT;
    return null;
  }

  /** The first problem in the design's order, or null */
  static validateNewApp(input: { name: string; redirectUri: string; platforms: AppPlatform[]; scopes: AppScope[] }): string | null {
    if (!input.name.trim()) return "Enter the app name.";
    const redirect = AppService.validateRedirect(input.redirectUri);
    if (redirect) return redirect;
    if (input.platforms.length === 0) return "Pick at least one platform.";
    if (input.scopes.length === 0) return "Pick at least one thing the app can read.";
    return null;
  }

  static summary(apps: AppModel[]): string {
    const on = apps.filter((a) => a.enabled).length;
    return `${apps.length} ${apps.length === 1 ? "app" : "apps"} · sign-in on for ${on}, off for ${apps.length - on}`;
  }

  list() {
    return this.apps.list();
  }
  add(input: NewAppInput, signal?: AbortSignal) {
    return this.apps.create({ ...input, name: input.name.trim(), redirectUri: input.redirectUri.trim() }, { signal });
  }
  setEnabled(id: string, enabled: boolean, signal?: AbortSignal) {
    return this.apps.setEnabled(id, enabled, { signal });
  }
  remove(id: string, signal?: AbortSignal) {
    return this.apps.remove(id, { signal });
  }
  rotateSecret(id: string, signal?: AbortSignal) {
    return this.apps.rotateSecret(id, { signal });
  }
}
