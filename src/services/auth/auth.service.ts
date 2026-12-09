import type { IAdminRepository, IAuthRepository, ISessionRepository } from "~/repositories/types/repositories";
import type { AdminModel, AppSignInResult, SessionModel, SignInFailure } from "~/models/auth/auth.model";
import { isApiError } from "~/api/core/api-base";
import { EmojiCodeUtil } from "~/utils/emoji-code.util";
import { LoginViewUtil } from "~/utils/login-view.util";

export type AdminSignInOutcome = { ok: true; admin: AdminModel } | { ok: false; failure: SignInFailure };
export type AppSignInOutcome = { ok: true; result: AppSignInResult } | { ok: false; failure: SignInFailure };

export class AuthService {
  constructor(
    private readonly auth: IAuthRepository,
    private readonly session: ISessionRepository,
    private readonly admins: IAdminRepository,
  ) {}

  /** Both sign-in forms: a full email, and something typed in the passcode field */
  static canSubmit(email: string, passcode: string): boolean {
    return LoginViewUtil.isEmail(email) && passcode.trim().length > 0;
  }

  /** Spaces and VS16 do not matter; the API reads the passcode as emojis, so the page sends it cleaned */
  static cleanPasscode(raw: string): string {
    return EmojiCodeUtil.split(raw).join("");
  }

  static toFailure(e: unknown): SignInFailure {
    if (!isApiError(e)) return { kind: "error", message: "Something went wrong." };
    if (e.code === "INVALID_CREDENTIALS") return { kind: "wrong", message: e.message, attemptsLeft: e.attemptsLeft };
    if (e.code === "TOO_MANY_ATTEMPTS") return { kind: "paused", message: e.message, retryAfterSeconds: e.retryAfterSeconds ?? null };
    if (e.code === "FORBIDDEN") return { kind: "off", message: e.message };
    return { kind: "error", message: e.message };
  }

  restore(): SessionModel | null {
    return this.session.load();
  }

  hasSession(): boolean {
    return this.session.load() !== null;
  }

  async signInAdmin(email: string, passcode: string, signal?: AbortSignal): Promise<AdminSignInOutcome> {
    void signal;
    try {
      const { session, admin } = await this.auth.adminSignIn(email.trim(), AuthService.cleanPasscode(passcode));
      this.session.save(session);
      return { ok: true, admin };
    } catch (e) {
      return { ok: false, failure: AuthService.toFailure(e) };
    }
  }

  async signInApp(clientId: string, email: string, passcode: string): Promise<AppSignInOutcome> {
    try {
      return { ok: true, result: await this.auth.appSignIn(clientId, email.trim(), AuthService.cleanPasscode(passcode)) };
    } catch (e) {
      return { ok: false, failure: AuthService.toFailure(e) };
    }
  }

  /** Clears the session on this device at once, then tells the API, best effort */
  async signOut(): Promise<void> {
    const call = this.auth.signOut().catch(() => undefined);
    this.session.clear();
    await call;
  }

  /** Ends the session on this device (401 from the API) */
  endSession(): void {
    this.session.clear();
  }

  async loadMe(): Promise<AdminModel | null> {
    try {
      return await this.admins.me();
    } catch {
      return null;
    }
  }
}
