import { PassmojiApiRepository } from "./passmoji-api.repo";
import { adminPasscodeToCodeMapper } from "~/api/mappers/passmoji.mapper";
import type { ISettingsRepository } from "~/repositories/types/repositories";
import type { AdminPasscodeResponseDto, SettingsResponseDto } from "~/api/dtos/responses/settings-response.model";
import type { AutoBlockModel, Inactivity } from "~/models/settings/settings.model";
import type { TokenLifetime } from "~/models/users/user.model";

type O = { signal?: AbortSignal };

export class SettingsRepository extends PassmojiApiRepository implements ISettingsRepository {
  async get() {
    const { data } = await this.api.request<SettingsResponseDto>("GET", "/admin/settings");
    return data;
  }
  async saveTokens(lifetime: TokenLifetime, o?: O) {
    await this.api.request("PUT", "/admin/settings/tokens", { lifetime }, o);
  }
  async saveAutoBlock(rules: AutoBlockModel, o?: O) {
    await this.api.request("PUT", "/admin/settings/auto-block", rules, o);
  }
  async saveSession(inactivity: Inactivity, o?: O) {
    await this.api.request("PUT", "/admin/settings/session", { inactivity }, o);
  }
  async newAdminPasscode(o?: O) {
    const { data } = await this.api.request<AdminPasscodeResponseDto>("POST", "/admin/settings/admin-passcode", { confirm: true }, o);
    return adminPasscodeToCodeMapper(data.passcode);
  }
}
