import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IAdminRepository } from "~/repositories/types/repositories";
import type { AdminDto } from "~/api/dtos/responses/auth-response.model";
import type { AdminAccountDto, CreatedAdminResponseDto } from "~/api/dtos/responses/admin-response.model";
import type { MessageResponseDto } from "~/api/dtos/responses/user-response.model";
import type { CreateAdminRequestDto } from "~/api/dtos/requests/requests.model";
import { adminAccountToModelMapper, adminDtoToModelMapper, createdAdminToModelMapper } from "~/api/mappers/passmoji.mapper";
import type { NewAdminInput } from "~/models/admins/admin-account.model";

export class AdminRepository extends PassmojiApiRepository implements IAdminRepository {
  async me() {
    const { data } = await this.api.request<AdminDto>("GET", "/admin/me");
    return adminDtoToModelMapper(data);
  }
  async list() {
    const { data } = await this.api.request<AdminAccountDto[]>("GET", "/admin/admins");
    return data.map(adminAccountToModelMapper);
  }
  async add(input: NewAdminInput, o?: { signal?: AbortSignal }) {
    const body: CreateAdminRequestDto = { name: input.name, email: input.email, role: input.role, ownerPasscode: input.ownerPasscode };
    const { data } = await this.api.request<CreatedAdminResponseDto>("POST", "/admin/admins", body, o);
    return createdAdminToModelMapper(data);
  }
  async sendPasscode(id: string, o?: { signal?: AbortSignal }) {
    const { data } = await this.api.request<MessageResponseDto>("POST", `/admin/admins/${encodeURIComponent(id)}/passcode/send`, undefined, o);
    return data.message;
  }
  async remove(id: string, ownerPasscode: string, o?: { signal?: AbortSignal }) {
    await this.api.request("DELETE", `/admin/admins/${encodeURIComponent(id)}`, { ownerPasscode }, o);
  }
}
