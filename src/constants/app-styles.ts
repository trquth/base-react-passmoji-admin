/** Shared class strings (radii, shadows, layout, field chrome) from the design boards */
export class AppStyles {
  static readonly PAGE = "mx-auto flex w-full max-w-[1160px] flex-col gap-5 px-8 pb-12 pt-8 max-[760px]:px-4";
  static readonly PAGE_NARROW = "mx-auto flex w-full max-w-[880px] flex-col gap-5 px-8 pb-12 pt-8 max-[760px]:px-4";
  static readonly CARD = "rounded-[14px] border border-(--color-w-border) bg-(--color-w-surface)";
  static readonly CARD_PADDED = `${AppStyles.CARD} p-5`;
  static readonly MODAL = "w-full rounded-2xl bg-(--color-w-surface) p-6 shadow-[0_20px_40px_rgba(18,21,28,0.25)] flex flex-col gap-4";
  static readonly TOAST_SHADOW = "shadow-[0_10px_30px_rgba(18,21,28,0.3)]";
  static readonly FIELD =
    "min-h-11 w-full rounded-[10px] border border-(--color-w-border-input) bg-(--color-w-surface) px-3 text-[15px] text-(--color-w-ink) placeholder:text-(--color-w-muted) disabled:bg-(--color-w-ground) disabled:text-(--color-w-muted)";
  static readonly FIELD_INVALID = "border-(--color-w-danger)";
  static readonly LABEL = "flex flex-col gap-1.5 text-[14px] font-medium";
  static readonly HINT = "text-[13px] font-normal text-(--color-w-muted)";
  static readonly SR_ONLY = "sr-only";
  static readonly TOUCH = "min-h-11 min-w-11";
  static readonly TABLE_CELL = "px-3 py-3 text-[14px]";
}

export class PageZIndex {
  static readonly MODAL = 50;
  static readonly TOAST = 60;
  static readonly LOADING = 70;
}
