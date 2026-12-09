export type AppPlatform = "macOS app" | "Web" | "iOS" | "Android";
/** The order the design lists platforms in, and the order a pick is kept in */
export const APP_PLATFORMS: AppPlatform[] = ["macOS app", "Web", "iOS", "Android"];
export type AppScope = "profile" | "email";

export interface AppModel {
  id: string; name: string; platforms: AppPlatform[]; clientId: string; redirectUri: string; scopes: AppScope[]; enabled: boolean; createdAt: Date;
}
export interface AppOptionModel { id: string; name: string; letter: string }
export interface NewAppInput { name: string; platforms: AppPlatform[]; redirectUri: string; scopes: AppScope[] }
/** The secret is returned once by the mutation that made it */
export interface NewSecretModel { id: string; clientId: string; secret: string }
export interface CreatedAppModel { app: AppModel; secret: string }
