import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IUserRepository } from "~/repositories/types/repositories";
import type { CreatedUserResponseDto, MessageResponseDto, NewTokenResponseDto, TokenLogDto, UserListResponseDto } from "~/api/dtos/responses/user-response.model";
import type { CreateUserRequestDto } from "~/api/dtos/requests/requests.model";
import { createdUserToModelMapper, newTokenToModelMapper, tokenLogToModelMapper, userListToModelMapper } from "~/api/mappers/passmoji.mapper";
import type { NewUserInput, TokenChannel, TokenLifetime, UserFilter } from "~/models/users/user.model";

type O = { signal?: AbortSignal };

export class UserRepository extends PassmojiApiRepository implements IUserRepository {
  async list(filter: UserFilter, q: string) {
    const { data } = await this.api.request<UserListResponseDto>("GET", "/admin/users", undefined, { params: { filter, q: q || undefined } });
    return userListToModelMapper(data);
  }
  async create(input: NewUserInput, o?: O) {
    const body: CreateUserRequestDto = { name: input.name, email: input.email, appIds: input.appIds, sendToken: input.sendToken, channel: input.channel };
    const { data } = await this.api.request<CreatedUserResponseDto>("POST", "/admin/users", body, o);
    return createdUserToModelMapper(data);
  }
  async generateToken(id: string, expiresIn?: TokenLifetime, o?: O) {
    const { data } = await this.api.request<NewTokenResponseDto>("POST", `/admin/users/${encodeURIComponent(id)}/tokens`, expiresIn ? { expiresIn } : {}, o);
    return newTokenToModelMapper(data);
  }
  async revokeToken(id: string, o?: O) {
    const { data } = await this.api.request<MessageResponseDto>("DELETE", `/admin/users/${encodeURIComponent(id)}/tokens/active`, undefined, o);
    return data.message;
  }
  async sendToken(id: string, channel: TokenChannel, o?: O) {
    const { data } = await this.api.request<MessageResponseDto>("POST", `/admin/users/${encodeURIComponent(id)}/tokens/send`, { channel }, o);
    return data.message;
  }
  async tokenLog() {
    const { data } = await this.api.request<TokenLogDto[]>("GET", "/admin/token-log");
    return data.map(tokenLogToModelMapper);
  }
}
