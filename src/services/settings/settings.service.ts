import type { ISettingsRepository } from "~/repositories/types/repositories";
import type { AutoBlockModel, Inactivity, SettingsModel } from "~/models/settings/settings.model";
import type { TokenLifetime } from "~/models/users/user.model";

import { BLOCK_OPTIONS, WINDOW_OPTIONS } from "~/constants/app-options";

const label = (opts: Array<{ value: string; label: string }>, v: string | number) => opts.find((o) => o.value === String(v))?.label ?? String(v);

export class SettingsService {
  constructor(private readonly settings: ISettingsRepository) {}

  /** "Auto-block: after 5 failed attempts within 15 minutes, an IP is blocked for 15 minutes, doubling each time it happens again." */
  static rulesSentence(r: AutoBlockModel): string {
    const base = `Auto-block: after ${r.attempts} failed attempts within ${label(WINDOW_OPTIONS, r.window)}, an IP is blocked for ${label(BLOCK_OPTIONS, r.block)}`;
    return r.escalate ? `${base}, doubling each time it happens again.` : `${base}.`;
  }

  static autoBlockDirty(a: AutoBlockModel, b: AutoBlockModel): boolean {
    return a.attempts !== b.attempts || a.window !== b.window || a.block !== b.block || a.escalate !== b.escalate;
  }

  get() {
    return this.settings.get();
  }
  async saveTokens(lifetime: TokenLifetime, signal?: AbortSignal) {
    await this.settings.saveTokens(lifetime, { signal });
  }
  async saveAutoBlock(rules: AutoBlockModel, signal?: AbortSignal) {
    await this.settings.saveAutoBlock(rules, { signal });
  }
  async saveSession(inactivity: Inactivity, signal?: AbortSignal) {
    await this.settings.saveSession(inactivity, { signal });
  }
  newAdminPasscode(signal?: AbortSignal) {
    return this.settings.newAdminPasscode({ signal });
  }
}

export type { SettingsModel };
