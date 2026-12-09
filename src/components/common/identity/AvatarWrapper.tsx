import { memo, type FC } from "react";
import { cn } from "~/components/common/shadcn";

export type AvatarTone = "accent" | "soft" | "sidebar";
const TONES: Record<AvatarTone, string> = { accent: "bg-(--color-w-accent) text-white", soft: "bg-(--color-w-accent-soft) text-(--color-w-accent)", sidebar: "bg-(--color-w-accent-avatar) text-white" };

export const AvatarWrapper: FC<{ name: string; size?: number; tone?: AvatarTone }> = memo(({ name, size = 32, tone = "soft" }) => (
  <span aria-hidden="true" style={{ width: size, height: size }} className={cn("flex flex-none items-center justify-center rounded-full font-bold", TONES[tone])}>
    {name.replace(/[^\p{L}]/gu, "").charAt(0).toUpperCase() || "A"}
  </span>
));
