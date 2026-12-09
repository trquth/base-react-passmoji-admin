import {
  Ban, Check, CircleAlert, CircleCheck, ClockAlert, Copy, Eye, EyeOff, KeyRound, LayoutGrid, Link, LogOut, Mail, Plus, RefreshCw, Search, Send,
  Settings, ShieldCheck, Trash2, TriangleAlert, Users, X,
} from "lucide-react";

/** Every icon a screen draws, by role (Icons board). Feather-style strokes, 24 viewBox, stroke 2 */
export class AppIcons {
  static readonly NAV_USERS = Users;
  static readonly NAV_APPS = LayoutGrid;
  static readonly NAV_SECURITY = ShieldCheck;
  static readonly NAV_SETTINGS = Settings;
  static readonly SIGN_OUT = LogOut;
  static readonly SEARCH = Search;
  static readonly ADD = Plus;
  static readonly GENERATE = KeyRound;
  static readonly NEW_SECRET = RefreshCw;
  static readonly COPY = Copy;
  static readonly SEND = Send;
  static readonly EMAIL = Mail;
  static readonly REVOKE = Ban;
  static readonly REMOVE = Trash2;
  static readonly CLOSE = X;
  static readonly LINK = Link;
  static readonly ALERT_CONFIRM = TriangleAlert;
  static readonly ALERT_FORM = CircleAlert;
  static readonly ALERT_EXPIRING = ClockAlert;
  static readonly SHOW = Eye;
  static readonly HIDE = EyeOff;
  static readonly CHECK = Check;
  static readonly CHECK_CIRCLE = CircleCheck;
  static readonly SHIELD = ShieldCheck;
}
