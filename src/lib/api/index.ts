import { createHttpApi } from './http';
import { createMockApi } from './mock';
import type { Api } from './types';

/** Mock in tests or with VITE_USE_MOCK=1; otherwise the Passmoji API under /api. */
export const useMock = import.meta.env.MODE === 'test' || import.meta.env.VITE_USE_MOCK === '1';

const make = (): Api => (useMock ? createMockApi({ latencyMs: import.meta.env.MODE === 'test' ? 0 : 350 }) : createHttpApi());
let current = make();

/** Single API entry point. */
export const api: Api = new Proxy({} as Api, {
  get: (_t, prop: string) => (current as unknown as Record<string, unknown>)[prop],
});
/** Fresh mock state (tests). No effect on the real API. */
export const resetApi = () => { current = make(); };

export * from './types';
export { keys } from './keys';
export { authStore } from './auth-store';
export { DEMO_ADMIN_PASSCODE } from './mock';
