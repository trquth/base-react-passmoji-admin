import type { AdminDto, AdminSignInResponseDto } from "~/api/dtos/responses/auth-response.model";
import type { CreatedUserResponseDto, NewTokenResponseDto, TokenLogDto, UserDto, UserListResponseDto } from "~/api/dtos/responses/user-response.model";
import type { AppDto, CreatedAppResponseDto } from "~/api/dtos/responses/app-response.model";
import type { IpDto, IpListResponseDto } from "~/api/dtos/responses/ip-response.model";
import type { AdminAccountDto, CreatedAdminResponseDto } from "~/api/dtos/responses/admin-response.model";
import type { AdminModel, AdminSignInResult } from "~/models/auth/auth.model";
import type { CreatedUserModel, NewTokenModel, TokenLogEntry, UserListModel, UserModel } from "~/models/users/user.model";
import type { AppModel, AppPlatform, AppScope, CreatedAppModel } from "~/models/apps/app.model";
import type { IpListModel, IpModel } from "~/models/security/ip.model";
import type { AdminAccountModel, CreatedAdminModel } from "~/models/admins/admin-account.model";

import { EmojiCodeUtil } from "~/utils/emoji-code.util";

const date = (s: string | null | undefined): Date | null => (s ? new Date(s) : null);

export const adminDtoToModelMapper = (d: AdminDto): AdminModel => ({ id: d.id, name: d.name, email: d.email, role: d.role });

/** `now` is the moment the answer arrived; the session ends `expiresIn` seconds later */
export const adminSignInToResultMapper = (d: AdminSignInResponseDto, now = Date.now()): AdminSignInResult => ({
  session: { accessToken: d.accessToken, expiresAt: now + d.expiresIn * 1000 },
  admin: adminDtoToModelMapper(d.admin),
});

export const userDtoToModelMapper = (d: UserDto): UserModel => ({ id: d.id, name: d.name, email: d.email, appIds: d.appIds, state: d.state, expiresAt: date(d.expiresAt), soon: d.soon });
export const userListToModelMapper = (d: UserListResponseDto): UserListModel => ({ items: d.items.map(userDtoToModelMapper), counts: d.counts });
export const newTokenToModelMapper = (d: NewTokenResponseDto): NewTokenModel => ({ token: d.token, expiresAt: new Date(d.expiresAt), replaced: d.replaced });
export const createdUserToModelMapper = (d: CreatedUserResponseDto): CreatedUserModel => ({ user: userDtoToModelMapper(d.user), token: d.token, expiresAt: d.expiresAt ? new Date(d.expiresAt) : undefined });
export const tokenLogToModelMapper = (d: TokenLogDto): TokenLogEntry => ({ userId: d.userId, email: d.email, channel: d.channel, sentAt: new Date(d.sentAt), expiresAt: new Date(d.expiresAt), masked: d.masked });

export const appDtoToModelMapper = (d: AppDto): AppModel => ({ id: d.id, name: d.name, platforms: [d.platform as AppPlatform], clientId: d.clientId, redirectUri: d.redirectUri, scopes: d.scopes as AppScope[], enabled: d.enabled, createdAt: new Date(d.createdAt) });
export const createdAppToModelMapper = ({ secret, ...app }: CreatedAppResponseDto): CreatedAppModel => ({ app: appDtoToModelMapper(app), secret });

export const ipDtoToModelMapper = (d: IpDto): IpModel => ({ ...d, lastAttemptAt: date(d.lastAttemptAt), blockedUntil: date(d.blockedUntil) });
export const ipListToModelMapper = (d: IpListResponseDto): IpListModel => ({ items: d.items.map(ipDtoToModelMapper), counts: d.counts });

export const adminAccountToModelMapper = (d: AdminAccountDto): AdminAccountModel => ({ id: d.id, name: d.name, email: d.email, role: d.role, lastSignInAt: date(d.lastSignInAt), you: d.you });
export const createdAdminToModelMapper = (d: CreatedAdminResponseDto): CreatedAdminModel => ({
  admin: adminAccountToModelMapper({ lastSignInAt: null, you: false, ...d.admin }),
  passcode: EmojiCodeUtil.split(d.passcode),
});

/** An admin passcode arrives as one string; the page shows it as 20 cells */
export const adminPasscodeToCodeMapper = (passcode: string): string[] => EmojiCodeUtil.split(passcode);
