import type { Request, Route } from "@playwright/test";

/** The fake origin the e2e build calls (`VITE_API_URL`). Nothing listens there: `page.route` answers everything. */
export const API_ORIGIN = "http://api.e2e.test";
export const API_PREFIX = "/api";

/** One request the app sent, as the test sees it */
export interface LoggedRequest {
  method: string;
  /** Path after `/api`, such as `/admin/users/u1/tokens` */
  path: string;
  query: Record<string, string>;
  /** Parsed JSON body, when the request sent JSON */
  json?: unknown;
  /** Route params from the matched handler key, such as `{ id: "u1" }` */
  params: Record<string, string>;
  authorization?: string;
}

export interface MockReply {
  status?: number;
  json?: unknown;
  headers?: Record<string, string>;
  /** Drop the connection: the app sees no answer */
  abort?: boolean;
  /** Wait this long (ms) before answering: for the slow loading state */
  delay?: number;
}

export type MockHandler = (req: LoggedRequest) => MockReply | Promise<MockReply>;
export type HandlerMap = Record<string, MockHandler>;

const STAMP = "2026-12-09T09:00:00.000Z";

/** `{ success: true, data }`, the API's envelope (a 204 has no body) */
export const ok = (data: unknown, status = 200): MockReply => (status === 204 ? { status } : { status, json: { success: true, data, message: "OK", timestamp: STAMP } });

/** `{ success: false, error }`, the API's error envelope; `extra` adds `attemptsLeft`, `retryAfterSeconds`, `details` */
export const failure = (status: number, code: string, message = code, extra: Record<string, unknown> = {}): MockReply => ({
  status,
  json: { success: false, error: { code, message, ...extra }, timestamp: STAMP },
});

interface CompiledRoute { key: string; method: string; regex: RegExp; names: string[]; handler: MockHandler }

function compile(key: string, handler: MockHandler): CompiledRoute {
  const [method, pattern] = key.split(" ");
  if (!method || !pattern) throw new Error(`Bad mock key "${key}": use "METHOD /path/:param"`);
  const names: string[] = [];
  const source = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/:(\w+)/g, (_, name: string) => {
    names.push(name);
    return "([^/]+)";
  });
  return { key, method, regex: new RegExp(`^${source}$`), names, handler };
}

/**
 * Answers every request to the fake API origin. Defaults make a working app; `on` and `fail` override one
 * endpoint for a test; `requests` is the log to assert on; a request with no handler gets 501 and fails the test.
 */
export class MockApi {
  readonly requests: LoggedRequest[] = [];
  readonly unhandled: string[] = [];
  private routes: CompiledRoute[] = [];

  constructor(defaults: HandlerMap) {
    for (const [key, handler] of Object.entries(defaults)) this.routes.push(compile(key, handler));
  }

  /** Replaces (or adds) the handler for `"METHOD /path/:param"`. Later calls win. */
  on(key: string, handler: MockHandler | MockReply): this {
    const fn: MockHandler = typeof handler === "function" ? handler : () => handler;
    this.routes = this.routes.filter((r) => r.key !== key);
    this.routes.unshift(compile(key, fn));
    return this;
  }

  /** Answers the endpoint with the API's error envelope */
  fail(key: string, status: number, code: string, message?: string, extra?: Record<string, unknown>): this {
    return this.on(key, failure(status, code, message, extra));
  }

  /** Answers the first call with `first`, then the handler that was there before */
  once(key: string, first: MockReply): this {
    const previous = this.routes.find((r) => r.key === key)?.handler;
    let used = false;
    return this.on(key, (req) => {
      if (!used) {
        used = true;
        return first;
      }
      return previous ? previous(req) : failure(501, "NOT_MOCKED", `No handler after once() for ${key}`);
    });
  }

  /** Requests matching `"METHOD /path"` exactly (the path without the query) */
  sent(method: string, path: string): LoggedRequest[] {
    return this.requests.filter((r) => r.method === method && r.path === path);
  }

  matching(pattern: RegExp): LoggedRequest[] {
    return this.requests.filter((r) => pattern.test(`${r.method} ${r.path}`));
  }

  async handleRoute(route: Route): Promise<void> {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (method === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders(request) });
      return;
    }
    const path = url.pathname.startsWith(API_PREFIX) ? url.pathname.slice(API_PREFIX.length) : url.pathname;
    const logged: LoggedRequest = { method, path, query: Object.fromEntries(url.searchParams), params: {}, authorization: request.headers()["authorization"], ...readBody(request) };
    this.requests.push(logged);

    for (const r of this.routes) {
      if (r.method !== method) continue;
      const match = r.regex.exec(path);
      if (!match) continue;
      logged.params = Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(match[i + 1] ?? "")]));
      const reply = await r.handler(logged);
      if (reply.abort) {
        await route.abort("connectionrefused");
        return;
      }
      if (reply.delay) await new Promise((res) => setTimeout(res, reply.delay));
      const headers = { ...corsHeaders(request), ...reply.headers };
      await route.fulfill({ status: reply.status ?? 200, headers, ...(reply.json !== undefined ? { contentType: "application/json", body: JSON.stringify(reply.json) } : {}) });
      return;
    }

    this.unhandled.push(`${method} ${path}`);
    await route.fulfill({ status: 501, headers: corsHeaders(request), contentType: "application/json", body: JSON.stringify(failure(501, "NOT_MOCKED", `No mock for ${method} ${path}`).json) });
  }
}

function corsHeaders(request: Request): Record<string, string> {
  return {
    "access-control-allow-origin": request.headers()["origin"] ?? "*",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "access-control-expose-headers": "retry-after",
  };
}

function readBody(request: Request): Pick<LoggedRequest, "json"> {
  const buffer = request.postDataBuffer();
  if (!buffer || !(request.headers()["content-type"] ?? "").includes("application/json")) return {};
  try {
    return { json: JSON.parse(buffer.toString("utf8")) };
  } catch {
    return {};
  }
}
