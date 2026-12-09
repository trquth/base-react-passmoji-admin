export type AdminRole = "owner" | "admin";

export interface AdminModel { id: string; name: string; email: string; role: AdminRole }

export interface SessionModel { accessToken: string; expiresAt: number }

export interface AdminSignInResult { session: SessionModel; admin: AdminModel }

/** What the API tells the sign-in page about a refused sign-in */
export type SignInFailure =
  | { kind: "wrong"; message: string; attemptsLeft?: number }
  | { kind: "paused"; message: string; retryAfterSeconds: number | null }
  | { kind: "off"; message: string }
  | { kind: "error"; message: string };

export interface AppSignInResult { redirectUri: string; message: string }
