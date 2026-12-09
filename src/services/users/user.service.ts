import type { IAppRepository, IUserRepository } from "~/repositories/types/repositories";
import type { NewUserInput, StatusTone, TokenLifetime, TokenState, UserFilter, UserModel } from "~/models/users/user.model";
import { isApiError } from "~/api/core/api-base";
import { LoginViewUtil } from "~/utils/login-view.util";

const MIN = 60_000;

export class UserService {
  constructor(private readonly users: IUserRepository, private readonly apps: IAppRepository) {}

  /** The first problem, in the design's order, or null */
  static validateNewUser(input: { name: string; email: string; appIds: string[] }): string | null {
    if (!input.name.trim()) return "Enter a name.";
    if (!LoginViewUtil.isEmail(input.email)) return "Enter a valid email address.";
    if (input.appIds.length === 0) return "Pick at least one app.";
    return null;
  }

  /** "in 42 min", "in 2 h" */
  static expiryText(expiresAt: Date | null, now = Date.now()): string {
    if (!expiresAt) return "—";
    const minutes = Math.max(0, Math.ceil((expiresAt.getTime() - now) / MIN));
    if (minutes < 1) return "in <1 min";
    if (minutes < 60) return `in ${minutes} min`;
    return `in ${Math.round(minutes / 60)} h`;
  }

  /** The saved lifetime, read back from `expiresAt` and rounded to the nearest of 15 minutes, 1 hour and 24 hours */
  static lifetimeLabel(expiresAt: Date, now = Date.now()): string {
    const minutes = (expiresAt.getTime() - now) / MIN;
    const options: Array<[number, TokenLifetime]> = [[15, "15m"], [60, "1h"], [1440, "24h"]];
    const [, best] = options.reduce((a, b) => (Math.abs(b[0] - minutes) < Math.abs(a[0] - minutes) ? b : a));
    return { "15m": "15 minutes", "1h": "1 hour", "24h": "24 hours" }[best];
  }

  static statusLook(state: TokenState): { label: string; tone: StatusTone } {
    return {
      active: { label: "Active token", tone: "success" as const },
      none: { label: "No token", tone: "neutral" as const },
      revoked: { label: "Revoked", tone: "danger" as const },
      expired: { label: "Expired", tone: "warning" as const },
    }[state];
  }

  static maskedFor(user: UserModel, masks: Map<string, string>, adminRole: boolean): string {
    if (user.state === "none") return "";
    if (user.state === "expired") return "";
    if (adminRole) return user.state === "active" ? "Hidden" : "";
    return masks.get(user.id) ?? "Hidden";
  }

  list(filter: UserFilter, q: string) {
    return this.users.list(filter, q);
  }

  appOptions() {
    return this.apps.options();
  }

  /** userId → masked token, from the sent log. Owner only: an Admin gets an empty map (Blocked on API) */
  async maskedTokens(ownerRole: boolean): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    if (!ownerRole) return map;
    try {
      const log = [...(await this.users.tokenLog())].sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
      for (const e of log) map.set(e.userId, e.masked);
    } catch (e) {
      if (!isApiError(e)) throw e;
    }
    return map;
  }

  /**
   * Adds a user and, when asked, makes a token. `sendToken` is never sent: with it the API emails the token at once and
   * drops the held code, so the modal's "Send by email" would then answer 409.
   */
  async addUser(input: NewUserInput, signal?: AbortSignal) {
    const created = await this.users.create({ ...input, sendToken: false }, { signal });
    if (!input.sendToken) return { user: created.user, token: undefined as undefined, tokenError: undefined as undefined };
    try {
      return { user: created.user, token: await this.users.generateToken(created.user.id, undefined, { signal }), tokenError: undefined as undefined };
    } catch (e) {
      return { user: created.user, token: undefined, tokenError: isApiError(e) ? e.message : "Something went wrong." };
    }
  }

  generate(id: string, signal?: AbortSignal) {
    return this.users.generateToken(id, undefined, { signal });
  }
  revoke(id: string, signal?: AbortSignal) {
    return this.users.revokeToken(id, { signal });
  }
  sendByEmail(id: string, signal?: AbortSignal) {
    return this.users.sendToken(id, "email", { signal });
  }
}
