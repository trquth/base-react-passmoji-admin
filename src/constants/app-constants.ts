export class AppConstants {
  static readonly APP_NAME = import.meta.env.VITE_APP_NAME ?? "Passmoji";
  static readonly TOAST_MS = 3200;
  /** After this long a loading modal offers "Cancel" (this app's choice; the design draws the slow state) */
  static readonly SLOW_LOADING_MS = 8000;
  static readonly CODE_LENGTH = 20;
}

export class PagePaths {
  static readonly ROOT = "/";
  static readonly LOGIN = "/login";
  static readonly USERS = "/users";
  static readonly APPS = "/apps";
  static readonly SECURITY = "/security";
  static readonly SETTINGS = "/settings";
}
