import { memo, type FC } from "react";
import { AppTypography } from "~/constants/app-fonts";

/** 20 tiles, 10 x 2, radius 9, 22px emoji. Shown only inside once-only modals. */
export const EmojiGridWrapper: FC<{ emojis: string[]; kind?: "Passcode" | "Token" }> = memo(({ emojis, kind = "Passcode" }) => (
  <div role="group" aria-label={`${kind}, ${emojis.length} emojis`} className="grid grid-cols-10 gap-1.5">
    {emojis.map((e, i) => (
      <span key={i} className={`flex aspect-square items-center justify-center rounded-[9px] border border-(--color-w-border-button) ${AppTypography.EMOJI_TILE}`}>{e}</span>
    ))}
  </div>
));

/** "🚀🍉🔑 •••": the masked token in a list */
export const MaskedCodeWrapper: FC<{ value: string }> = memo(({ value }) => (
  <span className="whitespace-nowrap text-[14px]" aria-label="Token hidden">{value}</span>
));
