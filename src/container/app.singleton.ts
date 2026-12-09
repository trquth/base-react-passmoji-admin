/** Composition root: the only place repositories and services are constructed. */
import ApiBase from "~/api/core/api-base";
import { AppEnv } from "~/constants/app-env";
import { SessionLocalRepository } from "~/repositories/local-storage/session.local-repo";
import { AuthRepository } from "~/repositories/api/auth.repo";
import { AdminRepository } from "~/repositories/api/admin.repo";
import { HealthRepository } from "~/repositories/api/health.repo";
import { UserRepository } from "~/repositories/api/user.repo";
import { AppRepository } from "~/repositories/api/app.repo";
import { AppService } from "~/services/apps/app.service";
import { IpRepository } from "~/repositories/api/ip.repo";
import { SettingsRepository } from "~/repositories/api/settings.repo";
import { IpService } from "~/services/security/ip.service";
import { SettingsService } from "~/services/settings/settings.service";
import { AdminService } from "~/services/admins/admin.service";
import { UserService } from "~/services/users/user.service";
import { AuthService } from "~/services/auth/auth.service";
import { useAuthStore } from "~/stores/auth/auth.store";

export const SIGNED_OUT_NOTICE = "You were signed out after being away. Sign in again.";

const sessionRepo = new SessionLocalRepository();

const api = new ApiBase({
  baseURL: AppEnv.API_URL,
  getAuthToken: () => sessionRepo.load()?.accessToken ?? null,
  // A 401 on any admin call ends the session once; concurrent calls see no token and stay quiet
  onSessionExpired: (message) => {
    sessionRepo.clear();
    useAuthStore.getState().end(message || SIGNED_OUT_NOTICE);
  },
  // 403 ADMIN_ROLE_REQUIRED keeps the session; the page shows the "can't open" state
  onRoleRequired: () => useAuthStore.getState().setRoleBlocked(true),
});

export const authRepository = new AuthRepository(api);
export const adminRepository = new AdminRepository(api);
export const healthRepository = new HealthRepository(api);

export const authService = new AuthService(authRepository, sessionRepo, adminRepository);
export const userRepository = new UserRepository(api);
export const appRepository = new AppRepository(api);
export const userService = new UserService(userRepository, appRepository);
export const appService = new AppService(appRepository);
export const ipRepository = new IpRepository(api);
export const settingsRepository = new SettingsRepository(api);
export const ipService = new IpService(ipRepository);
export const settingsService = new SettingsService(settingsRepository);
export const adminService = new AdminService(adminRepository);
