export interface AppDto { id: string; name: string; platform: string; clientId: string; redirectUri: string; scopes: string[]; enabled: boolean; createdAt: string }
export type CreatedAppResponseDto = AppDto & { secret: string };
export interface AppOptionDto { id: string; name: string; letter: string }
export interface NewSecretResponseDto { id: string; clientId: string; secret: string }
