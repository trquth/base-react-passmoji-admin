type LogLevel = "info" | "warn" | "error" | "debug";

const LOG_ICONS: Record<LogLevel, string> = {
  info: "ℹ️",
  warn: "⚠️",
  error: "❌",
  debug: "🐛",
};

class LogUtil {
  private static instance: LogUtil;
  private enabled = import.meta.env.VITE_ENV !== "prod";

  public static getInstance(): LogUtil {
    if (!LogUtil.instance) {
      LogUtil.instance = new LogUtil();
    }
    return LogUtil.instance;
  }

  public info(tag: string, message: string, data?: unknown): void {
    this.print("info", tag, message, data);
  }

  public warn(tag: string, message: string, data?: unknown): void {
    this.print("warn", tag, message, data);
  }

  public error(tag: string, message: string, data?: unknown): void {
    this.print("error", tag, message, data);
  }

  public debug(tag: string, message: string, data?: unknown): void {
    this.print("debug", tag, message, data);
  }

  private print(level: LogLevel, tag: string, message: string, data?: unknown): void {
    if (!this.enabled) return;
    const line = `${LOG_ICONS[level]} [${tag}] ${message}`;
    const fn = level === "debug" ? console.debug : console[level];
    if (data === undefined) fn(line);
    else fn(line, data);
  }
}

export const logger = LogUtil.getInstance();
