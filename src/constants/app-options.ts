import type { Inactivity } from "~/models/settings/settings.model";
import type { TokenLifetime } from "~/models/users/user.model";
import type { AdminRole } from "~/models/auth/auth.model";

type Opt = { value: string; label: string };

export const LIFETIME_OPTIONS: Array<{ value: TokenLifetime; label: string }> = [{ value: "15m", label: "15 minutes" }, { value: "1h", label: "1 hour" }, { value: "24h", label: "24 hours" }];
export const ATTEMPT_OPTIONS: Opt[] = [{ value: "3", label: "3 failed attempts" }, { value: "5", label: "5 failed attempts" }, { value: "10", label: "10 failed attempts" }];
export const WINDOW_OPTIONS: Opt[] = [{ value: "5", label: "5 minutes" }, { value: "15", label: "15 minutes" }, { value: "60", label: "1 hour" }];
export const BLOCK_OPTIONS: Opt[] = [{ value: "15", label: "15 minutes" }, { value: "60", label: "1 hour" }, { value: "1440", label: "24 hours" }];
export const INACTIVITY_OPTIONS: Array<{ value: Inactivity; label: string }> = [{ value: "15m", label: "15 minutes" }, { value: "30m", label: "30 minutes" }, { value: "1h", label: "1 hour" }, { value: "never", label: "Never" }];

export const ROLE_INFO: Record<AdminRole, { name: string; article: string; short: string; legend: string }> = {
  owner: { name: "Owner", article: "an owner", short: "Everything, including adding and removing admins.", legend: "Everything: users, apps, security, settings, and adding or removing admins." },
  admin: { name: "Admin", article: "an admin", short: "Users only: add users, generate and revoke tokens.", legend: "Users only: add users, generate and revoke tokens. Can’t open Apps, Security or Settings." },
};
