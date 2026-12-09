import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IAuthRepository } from "~/repositories/types/repositories";
import type { AdminSignInResponseDto, AppSignInResponseDto } from "~/api/dtos/responses/auth-response.model";
import type { AdminSignInRequestDto, AppSignInRequestDto } from "~/api/dtos/requests/requests.model";
import { adminSignInToResultMapper } from "~/api/mappers/passmoji.mapper";

export class AuthRepository extends PassmojiApiRepository implements IAuthRepository {
  async adminSignIn(email: string, passcode: string) {
    const body: AdminSignInRequestDto = { email, passcode };
    const { data } = await this.api.request<AdminSignInResponseDto>("POST", "/auth/admin/signin", body);
    return adminSignInToResultMapper(data);
  }

  async signOut(): Promise<void> {
    await this.api.request("POST", "/auth/signout");
  }

  async appSignIn(clientId: string, email: string, passcode: string) {
    const body: AppSignInRequestDto = { clientId, email, passcode };
    const { data } = await this.api.request<AppSignInResponseDto>("POST", "/auth/signin", body);
    return { redirectUri: data.redirectUri, message: data.message };
  }
}
