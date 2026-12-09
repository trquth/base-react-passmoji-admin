export type IpState = "watch" | "temp" | "perm" | "trusted";
export type IpFilter = "all" | "blocked" | "watch" | "trusted";

export interface IpModel {
  ip: string; state: IpState; fails: number; limit: number; lastAttemptAt: Date | null; apps: string[]; note: string; blockedUntil: Date | null;
}
export interface IpListModel { items: IpModel[]; counts: Record<IpFilter, number> }

export type IpActionKind = "trust" | "block" | "unblock" | "block-permanent" | "untrust";
export interface IpAction { kind: IpActionKind; label: string; danger: boolean }
