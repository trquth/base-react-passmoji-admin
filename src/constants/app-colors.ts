// Palette source: Passmoji design canvas, "Color" page ("Navy Vault").
// https://claude.ai/artifact/NWaod7h5nFVGVDirc77TT8

//REMINDER : ADD NEW COLOR TO ColorSchema CLASS BELOW
//AND RUN "pnpm sync-colors" TO UPDATE THE CSS VARIABLES IN src/styles/app.css
export class ColorSchema {
  // 1. ACCENT — navy
  static readonly ACCENT = "#1E3A5F"; // primary buttons, links, focus ring
  static readonly ACCENT_DEEP = "#142840"; // sidebar and login panel
  static readonly ACCENT_SOFT = "#E6EDF5"; // chips, avatars, info banner
  static readonly ACCENT_AVATAR = "#2B4C76"; // sidebar avatar

  // 2. SURFACES
  static readonly GROUND = "#F4F6F9"; // page background, Client ID box
  static readonly SURFACE = "#FFFFFF"; // cards, modals, inputs
  static readonly TABLE_HEAD = "#F7F8FA";
  static readonly NEUTRAL = "#EEF0F3"; // neutral chips and badges

  // 3. INK
  static readonly INK = "#12151C"; // text, toast background
  static readonly INK_SOFT = "#474D59"; // table heads, labels
  static readonly MUTED = "#5B6270"; // hints

  // 4. LINES
  static readonly BORDER = "#E3E6EB";
  static readonly BORDER_INPUT = "#C9CED6";
  static readonly BORDER_BUTTON = "#D3D7DE";

  // 5. STATES
  static readonly DISABLED_TILE = "#8A919E";
  static readonly SWITCH_OFF = "#B8BEC8";
  static readonly SIDEBAR_TEXT = "#C9D4E3";
  static readonly SIDEBAR_MUTED = "#AFC0D6";

  // 6. STATUS — each as text on soft background
  static readonly SUCCESS = "#116B3D";
  static readonly SUCCESS_SOFT = "#E6F4EC";
  static readonly WARNING = "#A15C07";
  static readonly WARNING_SOFT = "#FDF3E2";
  static readonly DANGER = "#B42318";
  static readonly DANGER_SOFT = "#FDECEA";
  static readonly DANGER_LINE = "#F1C4BF";
  static readonly TOAST_CHECK = "#7FD3A6";

  // 7. ILLUSTRATION
  static readonly ILLUSTRATION = "#8FB0D6";
  static readonly ILLUSTRATION_SOFT = "#DCE5F0";

  // 8. SKELETON
  static readonly SKELETON = "#E6E9EE";
  static readonly SKELETON_HIGHLIGHT = "#F3F5F8";
}

/** Colors that are not opaque hex (not generated into CSS variables) */
export class AlphaColors {
  static readonly SCRIM = "rgba(18,21,28,0.55)";
  static readonly SIDEBAR_ACTIVE = "rgba(255,255,255,0.14)";
  static readonly SIDEBAR_HOVER = "rgba(255,255,255,0.08)";
}

const v = (name: string) => `var(--color-w-${name})`;

/** Raw values for SVG props and inline styles; prefer the Tailwind classes */
export class AppColors {
  static readonly ACCENT = v("accent");
  static readonly ACCENT_DEEP = v("accent-deep");
  static readonly ACCENT_SOFT = v("accent-soft");
  static readonly SURFACE = v("surface");
  static readonly INK = v("ink");
  static readonly MUTED = v("muted");
  static readonly SUCCESS = v("success");
  static readonly WARNING = v("warning");
  static readonly DANGER = v("danger");
  static readonly ILLUSTRATION = v("illustration");
  static readonly ILLUSTRATION_SOFT = v("illustration-soft");
}

export class AppTextColors {
  static readonly INK = "text-(--color-w-ink)";
  static readonly SOFT = "text-(--color-w-ink-soft)";
  static readonly MUTED = "text-(--color-w-muted)";
  static readonly ACCENT = "text-(--color-w-accent)";
  static readonly WHITE = "text-(--color-w-surface)";
  static readonly SUCCESS = "text-(--color-w-success)";
  static readonly WARNING = "text-(--color-w-warning)";
  static readonly DANGER = "text-(--color-w-danger)";
}
