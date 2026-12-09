import { memo, type FC } from "react";
import { PassmojiLogo } from "~/components/brand/PassmojiLogo";

export const LoginPanel: FC = memo(() => (
  <aside className="on-dark relative flex flex-col justify-between overflow-hidden bg-(--color-w-accent-deep) p-12 text-white max-[860px]:p-6">
    <svg aria-hidden="true" width="100%" height="100%" className="absolute inset-0 opacity-[0.09]">
      <defs>
        <pattern id="pmdots" width="56" height="56" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="3.4" fill="white" />
          <circle cx="36" cy="8" r="3.4" fill="white" />
          <circle cx="36" cy="36" r="3.4" fill="white" />
          <circle cx="8" cy="36" r="2" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pmdots)" />
    </svg>
    <PassmojiLogo className="relative z-10 text-[20px]" />
    <div className="relative z-10 flex max-w-[420px] flex-col gap-4 max-[860px]:hidden">
      <h2 className="text-[40px] font-bold leading-[1.15]">One passcode for every app you use.</h2>
      <p className="text-[16px] text-(--color-w-sidebar-text)">Sign in once with Passmoji and pick up where you left off.</p>
    </div>
    <div aria-hidden="true" className="max-[860px]:hidden" />
  </aside>
));
