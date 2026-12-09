import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from "axios";
import { logger } from "~/utils/log.util";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  /** Returns the bearer token for each request */
  getAuthToken?: () => string | null;
  /** Called once when a signed-in call answers 401 UNAUTHORIZED (the session is over); gets the API's message */
  onSessionExpired?: (message: string) => void;
  /** Called on 403 ADMIN_ROLE_REQUIRED: the session is kept */
  onRoleRequired?: () => void;
}

export interface ApiPageMeta { page: number; limit: number; total: number; totalPages: number }

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: unknown;
  success: boolean;
  meta?: ApiPageMeta;
}

export interface ApiErrorDetail { field: string; issue: string }

export interface ApiErrorResponse {
  message: string;
  /** The API's `error.code`, or the client-only `NETWORK` / `CANCELLED` */
  code?: string;
  status?: number;
  details?: ApiErrorDetail[];
  attemptsLeft?: number;
  /** Seconds to wait after a 429; `null` means blocked for good */
  retryAfterSeconds?: number | null;
  success: false;
}

export const NETWORK_MESSAGE = "Could not reach Passmoji. Check your connection and try again.";
const SERVER_MESSAGE = "Something went wrong.";

const STATUS_CODES: Record<number, string> = { 400: "VALIDATION_ERROR", 401: "UNAUTHORIZED", 403: "FORBIDDEN", 404: "NOT_FOUND", 422: "UNPROCESSABLE", 429: "TOO_MANY_ATTEMPTS", 503: "SERVICE_UNAVAILABLE" };

export function isApiError(e: unknown): e is ApiErrorResponse {
  return typeof e === "object" && e !== null && "success" in e && (e as { success: unknown }).success === false && "message" in e;
}

export default class ApiBase {
  public axiosInstance: AxiosInstance;
  public baseURL: string;
  private readonly tokenProvider?: () => string | null;
  private readonly onSessionExpired?: (message: string) => void;
  private readonly onRoleRequired?: () => void;

  constructor(config: ApiConfig) {
    this.baseURL = config.baseURL;
    this.tokenProvider = config.getAuthToken;
    this.onSessionExpired = config.onSessionExpired;
    this.onRoleRequired = config.onRoleRequired;

    this.axiosInstance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: { "Content-Type": "application/json", ...config.headers },
    });

    // Logs keep method and path only: bodies carry passcodes, tokens and secrets
    this.axiosInstance.interceptors.request.use((request) => {
      logger.info("API", `Request: ${request.method?.toUpperCase()} ${request.url}`);
      const token = this.getAuthToken();
      if (token) request.headers.Authorization = `Bearer ${token}`;
      return request;
    });

    this.axiosInstance.interceptors.response.use(
      (response) => {
        logger.info("API", `Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        const mapped = this.handleError(error);
        logger.error("API", `Error: ${mapped.status ?? "NETWORK"} ${error.config?.method?.toUpperCase()} ${error.config?.url} ${mapped.code ?? ""}`);
        // A 401 on a signed-in call ends the session; later calls in flight see no token and stay quiet
        if (mapped.code === "UNAUTHORIZED" && this.getAuthToken()) this.onSessionExpired?.(mapped.message);
        if (mapped.code === "ADMIN_ROLE_REQUIRED") this.onRoleRequired?.();
        return Promise.reject(mapped);
      },
    );
  }

  public getAuthToken(): string | null {
    return this.tokenProvider?.() ?? null;
  }

  public setHeader(key: string, value: string): void {
    this.axiosInstance.defaults.headers.common[key] = value;
  }

  public removeHeader(key: string): void {
    delete this.axiosInstance.defaults.headers.common[key];
  }

  public handleError(error: AxiosError): ApiErrorResponse {
    if (axios.isCancel(error)) return { message: "Cancelled", code: "CANCELLED", success: false };
    if (!error.response) return { message: NETWORK_MESSAGE, code: "NETWORK", status: 0, success: false };

    const status = error.response.status;
    const body = error.response.data as { error?: { code?: string; message?: string; details?: ApiErrorDetail[]; attemptsLeft?: number; retryAfterSeconds?: number | null } } | string | undefined;
    const err = typeof body === "object" && body !== null ? body.error : undefined;
    const code = err?.code ?? (status >= 500 ? "INTERNAL_ERROR" : STATUS_CODES[status] ?? "UNPROCESSABLE");
    const message = err?.message ?? (status >= 500 ? SERVER_MESSAGE : error.message);

    const result: ApiErrorResponse = { message, code, status, success: false };
    if (err?.details) result.details = err.details;
    if (typeof err?.attemptsLeft === "number") result.attemptsLeft = err.attemptsLeft;
    if (code === "TOO_MANY_ATTEMPTS") {
      if (err && "retryAfterSeconds" in err && (err.retryAfterSeconds === null || typeof err.retryAfterSeconds === "number")) {
        result.retryAfterSeconds = err.retryAfterSeconds;
      } else {
        const header = Number((error.response.headers as Record<string, unknown> | undefined)?.["retry-after"]);
        if (Number.isFinite(header) && header > 0) result.retryAfterSeconds = header;
      }
    }
    return result;
  }

  public async request<T = unknown>(method: HttpMethod, url: string, body?: unknown, options?: { signal?: AbortSignal; params?: Record<string, unknown> }): Promise<ApiResponse<T>> {
    const response: AxiosResponse<T> = await this.axiosInstance.request<T>({ method, url, data: body, signal: options?.signal, params: options?.params });
    const payload = response.data as unknown;
    const enveloped = typeof payload === "object" && payload !== null && "success" in payload && "data" in payload;
    return {
      data: (enveloped ? (payload as { data: T }).data : (response.data || undefined)) as T,
      meta: enveloped ? (payload as { meta?: ApiPageMeta }).meta : undefined,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      success: response.status >= 200 && response.status < 300,
    };
  }
}
