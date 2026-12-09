import { memo, type FC } from "react";
import { AppIcons } from "~/constants/app-icons";
import { WButton } from "@/components/common/button";

/** Read-only mono value with a Copy button (Client ID, Client secret) */
export const CopyFieldWrapper: FC<{ label: string; value: string; onCopy: () => void; copyLabel?: string }> = memo(({ label, value, onCopy, copyLabel = "Copy" }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-[14px] font-medium">{label}</span>
    <div className="flex items-center gap-2 rounded-lg border border-(--color-w-border) bg-(--color-w-ground) p-2 pl-3">
      <code className="min-w-0 flex-1 break-all font-mono-app text-[13px]">{value}</code>
      <WButton variant="secondary" compact icon={<AppIcons.COPY size={16} aria-hidden="true" />} onClick={onCopy} aria-label={`${copyLabel} ${label}`}>{copyLabel}</WButton>
    </div>
  </div>
));
