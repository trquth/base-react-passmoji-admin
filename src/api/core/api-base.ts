import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from "axios";
import { logger } from "~/utils/log.util";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  /** Returns the bearer token for each request (e.g. from the session repository) */
  getAuthToken?: () => string | null;
  /** Called once on a 401; resolves with a fresh access token (the request is retried) or null (give up) */
  refreshAuthToken?: () => Promise<string | null>;
  /** Called when a 401 could not be recovered, e.g. to sign the admin out */
  onSessionExpired?: () => void;
}

/** Every successful response of the Passmoji API is wrapped as { success, data, message, meta?, timestamp } */
export interface ApiPageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: unknown;
  success: boolean;
  meta?: ApiPageMeta;
}

export interface ApiErrorResponse {
  message: string;
  /** Machine-readable code from the API envelope, e.g. INVALID_CREDENTIALS */
  code?: string;
  status?: number;
  /** Seconds from the `Retry-After` header of a 429, when the browser lets us read it (the API must expose it via CORS) */
  retryAfterSeconds?: number;
  data?: unknown;
  success: boolean;
}

/** Calls that must never trigger a token refresh: they carry no session, or are the refresh itself */
const NO_REFRESH_PATHS = ["/auth/login", "/auth/refresh"];

export default class ApiBase {
  public axiosInstance: AxiosInstance;
  public baseURL: string;
  private readonly tokenProvider?: () => string | null;
  private readonly refreshAuthToken?: () => Promise<string | null>;
  private readonly onSessionExpired?: () => void;
  private refreshing?: Promise<string | null>;

  constructor(config: ApiConfig) {
    this.baseURL = config.baseURL;
    this.tokenProvider = config.getAuthToken;
    this.refreshAuthToken = config.refreshAuthToken;
    this.onSessionExpired = config.onSessionExpired;

    this.axiosInstance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        "Content-Type": "application/json",
        ...config.headers,
      },
    });

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (request) => {
        logger.info("API", `Request: ${request.method?.toUpperCase()} ${request.url}`, {
          params: request.params,
          data: request.data,
        });
        const token = this.getAuthToken();
        if (token) {
          request.headers.Authorization = `Bearer ${token}`;
        }
        return request;
      },
      (error) => {
        logger.error("API", "Request error", error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        logger.info("API", `Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
        return response;
      },
      async (error: AxiosError) => {
        const retried = await this.retryAfterRefresh(error);
        if (retried) return retried;
        logger.error("API", `Error: ${error.response?.status || "NETWORK"} ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
          status: error.response?.status,
          message: error.message,
        });
        return Promise.reject(this.handleError(error));
      },
    );
  }

  /** On a 401 for a signed-in request: refresh the token once (shared by concurrent calls) and replay the request. */
  private async retryAfterRefresh(error: AxiosError): Promise<AxiosResponse | undefined> {
    const config = error.config as (AxiosError["config"] & { _retried?: boolean }) | undefined;
    if (error.response?.status !== 401 || !config || config._retried || NO_REFRESH_PATHS.includes(config.url ?? "") || !this.refreshAuthToken || !this.getAuthToken()) {
      return undefined;
    }
    config._retried = true;
    this.refreshing ??= this.refreshAuthToken().finally(() => {
      this.refreshing = undefined;
    });
    const token = await this.refreshing;
    if (!token) {
      this.onSessionExpired?.();
      return undefined;
    }
    config.headers.Authorization = `Bearer ${token}`;
    return this.axiosInstance.request(config);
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
    if (error.response) {
      const status = error.response.status;
      const body = error.response.data as { message?: string; error?: { code?: string; message?: string } } | undefined;
      const retryAfter = Number((error.response.headers as Record<string, unknown> | undefined)?.["retry-after"]);
      return {
        message: body?.error?.message || body?.message || error.message,
        code: body?.error?.code,
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
        status,
        data: error.response.data,
        success: false,
      };
    }
    if (error.request) {
      return { message: "No response from server", status: 0, success: false };
    }
    return { message: error.message, success: false };
  }

  public async request<T = unknown>(
    method: HttpMethod,
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
  ): Promise<ApiResponse<T>> {
    const response: AxiosResponse<T> = await this.axiosInstance.request<T>({
      method,
      url,
      data: body,
      headers: headers ?? {},
    });
    const payload = response.data as unknown;
    const enveloped = typeof payload === "object" && payload !== null && "success" in payload && "data" in payload;
    return {
      data: (enveloped ? (payload as { data: T }).data : response.data) as T,
      meta: enveloped ? (payload as { meta?: ApiPageMeta }).meta : undefined,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      success: response.status >= 200 && response.status < 300,
    };
  }
}
