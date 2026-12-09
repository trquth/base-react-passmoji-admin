import { memo, useState, type FC } from "react";
import { NavLink } from "react-router";
import { PassmojiLogo } from "~/components/brand/PassmojiLogo";
import { WAvatar } from "@/components/common/identity";
import { WConfirmModal } from "@/components/common/modal";
import { AppIcons } from "~/constants/app-icons";
import { PagePaths } from "~/constants/app-constants";
import { cn } from "~/components/common/shadcn";
import { useCurrentAdmin } from "~/hooks/auth/use-current-admin";
import { useSignOut } from "~/hooks/auth/use-sign-out";
import { useApiVersion } from "~/hooks/auth/use-api-version";

const NAV = [
  { to: PagePaths.USERS, label: "Users", icon: AppIcons.NAV_USERS, ownerOnly: false },
  { to: PagePaths.APPS, label: "Apps", icon: AppIcons.NAV_APPS, ownerOnly: true },
  { to: PagePaths.SECURITY, label: "Security", icon: AppIcons.NAV_SECURITY, ownerOnly: true },
  { to: PagePaths.SETTINGS, label: "Settings", icon: AppIcons.NAV_SETTINGS, ownerOnly: true },
];

const LINK = "flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-[15px] text-(--color-w-sidebar-text) hover:bg-white/8";

/** 240px navy sidebar; a static top bar at 760px and under. The nav follows the admin's role. */
export const DashboardSidebar: FC = memo(() => {
  const { admin, isOwner } = useCurrentAdmin();
  const version = useApiVersion();
  const signOut = useSignOut();
  const [confirming, setConfirming] = useState(false);
  const items = NAV.filter((i) => !i.ownerOnly || isOwner);

  return (
    <>
      <aside className="on-dark sticky top-0 flex h-screen w-60 flex-none flex-col gap-7 bg-(--color-w-accent-deep) px-3.5 py-5 max-[760px]:static max-[760px]:h-auto max-[760px]:w-full max-[760px]:flex-row max-[760px]:flex-wrap max-[760px]:items-center max-[760px]:gap-3 max-[760px]:px-4 max-[760px]:py-2.5">
        <PassmojiLogo admin className="px-1.5" />
        <nav aria-label="Admin sections" className="flex flex-1 flex-col gap-1 max-[760px]:flex-row max-[760px]:flex-wrap">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} className={({ isActive }) => cn(LINK, isActive && "bg-white/14 font-semibold text-white hover:bg-white/14")}>
              <i.icon size={18} aria-hidden="true" />
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-2 border-t border-white/14 pt-3.5 max-[760px]:ml-auto max-[760px]:border-0 max-[760px]:pt-0">
          <div className="flex items-center gap-2.5">
            <WAvatar name={admin?.name ?? "Admin"} tone="sidebar" />
            <span className="min-w-0 flex-1 truncate text-[14px] text-(--color-w-sidebar-text) max-[760px]:hidden">{admin?.name ?? "Admin"}</span>
            <button type="button" aria-label="Sign out" title="Sign out" onClick={() => setConfirming(true)} className="flex size-11 items-center justify-center rounded-[10px] text-(--color-w-sidebar-text) hover:bg-white/8">
              <AppIcons.SIGN_OUT size={18} aria-hidden="true" />
            </button>
          </div>
          <span title="Passmoji version" className="font-mono-app text-[12px] text-(--color-w-sidebar-muted) max-[760px]:hidden">Passmoji{version ? ` v${version}` : ""}</span>
        </div>
      </aside>
      <WConfirmModal
        open={confirming} mark="signout" title="Sign out of Passmoji Admin?"
        body="You’ll be signed out on this device only. Users, their tokens and connected apps keep working as normal."
        cancelLabel="Stay signed in" confirmLabel="Sign out" confirmIcon={<AppIcons.SIGN_OUT size={16} aria-hidden="true" />}
        onCancel={() => setConfirming(false)} onConfirm={() => { setConfirming(false); void signOut(); }}
      />
    </>
  );
});
