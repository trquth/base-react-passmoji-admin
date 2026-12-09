import { memo, type FC } from "react";
import { AppIcon } from "./AppIcon";

/** Logo: the inverted pattern tile beside "Passmoji" (login panel) or "Passmoji Admin" (sidebar) */
export const PassmojiLogo: FC<{ admin?: boolean; size?: number; className?: string }> = memo(({ admin = false, size = 36, className }) => (
  <span className={`flex items-center gap-2.5 text-white ${className ?? ""}`}>
    <AppIcon size={size} inverted />
    <span className="text-[17px] font-bold">
      Passmoji{admin && <span className="font-normal opacity-80"> Admin</span>}
    </span>
  </span>
));
