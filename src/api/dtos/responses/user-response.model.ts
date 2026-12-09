export interface UserDto { id: string; name: string; email: string; appIds: string[]; state: "active" | "none" | "revoked" | "expired"; expiresAt: string | null; soon: boolean }
export interface UserListResponseDto { items: UserDto[]; counts: { all: number; active: number; revoked: number; none: number } }
export interface NewTokenResponseDto { token: string[]; expiresAt: string; replaced: boolean }
export interface CreatedUserResponseDto { user: UserDto; token?: string[]; expiresAt?: string }
export interface TokenLogDto { userId: string; email: string; channel: string; sentAt: string; expiresAt: string; masked: string }
export interface MessageResponseDto { message: string }
