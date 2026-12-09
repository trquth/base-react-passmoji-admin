export type TokenState = "active" | "none" | "revoked" | "expired";
export type UserFilter = "all" | "active" | "none" | "revoked";
export type TokenChannel = "email" | "inapp";
export type TokenLifetime = "15m" | "1h" | "24h";

export interface UserModel {
  id: string; name: string; email: string; appIds: string[];
  state: TokenState; expiresAt: Date | null; soon: boolean;
}
export interface UserListModel { items: UserModel[]; counts: Record<UserFilter, number> }
export interface NewTokenModel { token: string[]; expiresAt: Date; replaced: boolean }
export interface CreatedUserModel { user: UserModel; token?: string[]; expiresAt?: Date }
export interface NewUserInput { name: string; email: string; appIds: string[]; sendToken: boolean; channel?: TokenChannel }
export interface TokenLogEntry { userId: string; email: string; channel: string; sentAt: Date; expiresAt: Date; masked: string }

/** Badge colour for a status; the badge component takes the same names */
export type StatusTone = "success" | "warning" | "danger" | "neutral";
