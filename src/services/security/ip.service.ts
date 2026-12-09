import type { IIpRepository } from "~/repositories/types/repositories";
import type { IpAction, IpFilter, IpModel } from "~/models/security/ip.model";
import type { StatusTone } from "~/models/users/user.model";

const MIN = 60_000;
const V4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const V6 = /^[0-9a-fA-F:.]+$/;
export const BAD_IP = "Enter a valid IPv4 or IPv6 address.";


export class IpService {
  constructor(private readonly ips: IIpRepository) {}

  static validateIp(ip: string): string | null {
    const v = ip.trim();
    return V4.test(v) || (v.includes(":") && V6.test(v)) ? null : BAD_IP;
  }

  static statusLook(ip: IpModel, now = Date.now()): { label: string; tone: StatusTone | "danger-solid" } {
    switch (ip.state) {
      case "watch": return { label: `Watching · ${ip.fails} of ${ip.limit}`, tone: "warning" };
      case "temp": return { label: `Blocked · ${IpService.leftText(ip.blockedUntil, now)}`, tone: "danger" };
      case "perm": return { label: "Blocked permanently", tone: "danger-solid" };
      case "trusted": return { label: "Trusted", tone: "success" };
    }
  }

  static leftText(until: Date | null, now = Date.now()): string {
    if (!until) return "blocked";
    const minutes = Math.max(1, Math.ceil((until.getTime() - now) / MIN));
    return minutes < 60 ? `${minutes} min left` : `${Math.ceil(minutes / 60)} h left`;
  }

  static lastText(at: Date | null, now = Date.now()): string {
    if (!at) return "—";
    const minutes = Math.max(0, Math.floor((now - at.getTime()) / MIN));
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return days === 1 ? "1 day ago" : `${days} days ago`;
  }

  /** Only the actions for the row's state */
  static actions(ip: IpModel): IpAction[] {
    switch (ip.state) {
      case "watch": return [{ kind: "trust", label: "Trust", danger: false }, { kind: "block", label: "Block", danger: true }];
      case "temp": return [{ kind: "unblock", label: "Unblock", danger: false }, { kind: "block-permanent", label: "Block permanently", danger: true }];
      case "perm": return [{ kind: "unblock", label: "Unblock", danger: false }];
      case "trusted": return [{ kind: "untrust", label: "Remove trust", danger: false }];
    }
  }

  static matches(ip: IpModel, query: string): boolean {
    const q = query.trim().toLowerCase();
    return !q || ip.ip.toLowerCase().includes(q);
  }

  list(filter: IpFilter) {
    return this.ips.list(filter);
  }
  trust(ip: string, note: string, signal?: AbortSignal) {
    return this.ips.trust(ip.trim(), note.trim(), { signal });
  }
  untrust(ip: string, signal?: AbortSignal) {
    return this.ips.untrust(ip, { signal });
  }
  block(ip: string, signal?: AbortSignal) {
    return this.ips.block(ip, { signal });
  }
  unblock(ip: string, signal?: AbortSignal) {
    return this.ips.unblock(ip, { signal });
  }
}
