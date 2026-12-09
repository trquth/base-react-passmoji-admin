export interface IpDto { ip: string; state: "watch" | "temp" | "perm" | "trusted"; fails: number; limit: number; lastAttemptAt: string | null; apps: string[]; note: string; blockedUntil: string | null }
export interface IpListResponseDto { items: IpDto[]; counts: { all: number; blocked: number; watch: number; trusted: number } }
