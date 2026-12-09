import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IAppRepository } from "~/repositories/types/repositories";
import type { AppDto, AppOptionDto, CreatedAppResponseDto, NewSecretResponseDto } from "~/api/dtos/responses/app-response.model";
import type { CreateAppRequestDto } from "~/api/dtos/requests/requests.model";
import { appDtoToModelMapper, createdAppToModelMapper } from "~/api/mappers/passmoji.mapper";
import { APP_PLATFORMS, type AppPlatform, type NewAppInput } from "~/models/apps/app.model";

type O = { signal?: AbortSignal };

/** Blocked on API: it stores one platform per app, so the first pick (in the design's order) is the one sent */
const firstPlatform = (picked: AppPlatform[]): string => APP_PLATFORMS.find((p) => picked.includes(p)) ?? "Web";

export class AppRepository extends PassmojiApiRepository implements IAppRepository {
  async list() {
    const { data } = await this.api.request<AppDto[]>("GET", "/admin/apps");
    return data.map(appDtoToModelMapper);
  }
  async options() {
    const { data } = await this.api.request<AppOptionDto[]>("GET", "/admin/apps/options");
    return data;
  }
  async create(input: NewAppInput, o?: O) {
    const body: CreateAppRequestDto = { name: input.name, platform: firstPlatform(input.platforms), redirectUri: input.redirectUri, scopes: input.scopes };
    const { data } = await this.api.request<CreatedAppResponseDto>("POST", "/admin/apps", body, o);
    return createdAppToModelMapper(data);
  }
  async setEnabled(id: string, enabled: boolean, o?: O) {
    const { data } = await this.api.request<AppDto>("PATCH", `/admin/apps/${encodeURIComponent(id)}`, { enabled }, o);
    return appDtoToModelMapper(data);
  }
  async remove(id: string, o?: O) {
    await this.api.request("DELETE", `/admin/apps/${encodeURIComponent(id)}`, undefined, o);
  }
  async rotateSecret(id: string, o?: O) {
    const { data } = await this.api.request<NewSecretResponseDto>("POST", `/admin/apps/${encodeURIComponent(id)}/secret`, undefined, o);
    return data;
  }
}
