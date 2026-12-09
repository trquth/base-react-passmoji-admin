import type { SignInFailure } from "~/models/auth/auth.model";

/** Copy and small rules for the sign-in page (wording from the Login boards) */
export class LoginViewUtil {
  static readonly EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  static readonly EMAIL_HINT = "The email on your Passmoji account.";
  static readonly EMAIL_ERROR = "Enter a full email address, like name@example.com.";
  static readonly WRONG = "That email and passcode don't match, or the passcode has expired.";

  /** The clientId of an end-user sign-in, or null for the admin */
  static appFromSearch(search: string): string | null {
    const v = new URLSearchParams(search).get("app")?.trim();
    return v ? v : null;
  }

  static isEmail(value: string): boolean {
    return LoginViewUtil.EMAIL.test(value.trim());
  }

  /** "12 minutes", "1 hour": rounds up so the visitor never comes back too early */
  static waitText(seconds: number): string {
    const minutes = Math.max(1, Math.ceil(seconds / 60));
    if (minutes < 60) return minutes === 1 ? "1 minute" : `${minutes} minutes`;
    const hours = Math.ceil(minutes / 60);
    return hours === 1 ? "1 hour" : `${hours} hours`;
  }

  static attemptsText(left: number): string {
    return left === 1 ? "1 attempt left" : `${left} attempts left`;
  }

  /** The alert above the fields for a wrong passcode; the pause length is Blocked on API, so it ends without "for …" */
  static wrongPasscode(f: Extract<SignInFailure, { kind: "wrong" }>): string {
    if (f.attemptsLeft === undefined) return f.message || LoginViewUtil.WRONG;
    return `${f.message || LoginViewUtil.WRONG} ${LoginViewUtil.attemptsText(f.attemptsLeft)} before sign-in is paused.`;
  }

  static pausedBody(retryAfterSeconds: number | null | undefined): string {
    const base = "Too many wrong passcodes came from this network.";
    const help = "If you think this is a mistake, ask your Passmoji admin.";
    return retryAfterSeconds ? `${base} Try again in ${LoginViewUtil.waitText(retryAfterSeconds)}. ${help}` : `${base} ${help}`;
  }
}
