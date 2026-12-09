import type { AdminModel, AdminSignInResult, AppSignInResult, SessionModel } from "~/models/auth/auth.model";
import type { CreatedUserModel, NewTokenModel, NewUserInput, TokenChannel, TokenLifetime, TokenLogEntry, UserFilter, UserListModel } from "~/models/users/user.model";
import type { AppModel, AppOptionModel, CreatedAppModel, NewAppInput, NewSecretModel } from "~/models/apps/app.model";
import type { IpFilter, IpListModel } from "~/models/security/ip.model";
import type { AutoBlockModel, Inactivity, SettingsModel } from "~/models/settings/settings.model";
import type { AdminAccountModel, CreatedAdminModel, NewAdminInput } from "~/models/admins/admin-account.model";

/** Writes take an AbortSignal so the loading modal's Cancel can stop them */
type Abortable = { signal?: AbortSignal };

export interface IAuthRepository {
  adminSignIn(email: string, passcode: string): Promise<AdminSignInResult>;
  signOut(): Promise<void>;
  appSignIn(clientId: string, email: string, passcode: string): Promise<AppSignInResult>;
}

export interface ISessionRepository {
  load(): SessionModel | null;
  save(session: SessionModel): void;
  clear(): void;
}

export interface IHealthRepository { version(): Promise<string | null> }

export interface IAdminRepository {
  me(): Promise<AdminModel>;
  list(): Promise<AdminAccountModel[]>;
  add(input: NewAdminInput, o?: Abortable): Promise<CreatedAdminModel>;
  sendPasscode(id: string, o?: Abortable): Promise<string>;
  remove(id: string, ownerPasscode: string, o?: Abortable): Promise<void>;
}

export interface IUserRepository {
  list(filter: UserFilter, q: string): Promise<UserListModel>;
  create(input: NewUserInput, o?: Abortable): Promise<CreatedUserModel>;
  generateToken(id: string, expiresIn?: TokenLifetime, o?: Abortable): Promise<NewTokenModel>;
  revokeToken(id: string, o?: Abortable): Promise<string>;
  sendToken(id: string, channel: TokenChannel, o?: Abortable): Promise<string>;
  tokenLog(): Promise<TokenLogEntry[]>;
}

export interface IAppRepository {
  list(): Promise<AppModel[]>;
  options(): Promise<AppOptionModel[]>;
  create(input: NewAppInput, o?: Abortable): Promise<CreatedAppModel>;
  setEnabled(id: string, enabled: boolean, o?: Abortable): Promise<AppModel>;
  remove(id: string, o?: Abortable): Promise<void>;
  rotateSecret(id: string, o?: Abortable): Promise<NewSecretModel>;
}

export interface IIpRepository {
  list(filter: IpFilter): Promise<IpListModel>;
  trust(ip: string, note: string, o?: Abortable): Promise<void>;
  untrust(ip: string, o?: Abortable): Promise<void>;
  block(ip: string, o?: Abortable): Promise<void>;
  unblock(ip: string, o?: Abortable): Promise<void>;
}

export interface ISettingsRepository {
  get(): Promise<SettingsModel>;
  saveTokens(lifetime: TokenLifetime, o?: Abortable): Promise<void>;
  saveAutoBlock(rules: AutoBlockModel, o?: Abortable): Promise<void>;
  saveSession(inactivity: Inactivity, o?: Abortable): Promise<void>;
  newAdminPasscode(o?: Abortable): Promise<string[]>;
}
