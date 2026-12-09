import { memo, type FC } from "react";
import { WSwitch } from "@/components/common/switch";
import { WBadge } from "@/components/common/badge";
import { WButton } from "@/components/common/button";
import { AppIcons } from "~/constants/app-icons";
import { appLetter, platformLabel, scopeLabel } from "~/utils/app-view.util";
import { cn } from "~/components/common/shadcn";
import type { AppModel } from "~/models/apps/app.model";

export const AppCard: FC<{
  app: AppModel; onToggle: (a: AppModel) => void; onCopyId: (a: AppModel) => void; onRotate: (a: AppModel) => void; onRemove: (a: AppModel) => void;
}> = memo(({ app, onToggle, onCopyId, onRotate, onRemove }) => (
  <article aria-labelledby={`app-${app.id}`} className="flex flex-col gap-3.5 rounded-[14px] border border-(--color-w-border) bg-(--color-w-surface) p-5">
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={cn("flex size-11 flex-none items-center justify-center rounded-xl text-[20px] font-bold text-white", app.enabled ? "bg-(--color-w-accent)" : "bg-(--color-w-disabled-tile)")}>{appLetter(app.name)}</span>
      <div className="min-w-0 flex-1">
        <h2 id={`app-${app.id}`} className="truncate text-[17px] font-semibold">{app.name}</h2>
        <div className="text-[13px] text-(--color-w-muted)">{platformLabel(app.platforms)}</div>
      </div>
      <WSwitch checked={app.enabled} onChange={() => onToggle(app)} label={`Sign-in with Passmoji for ${app.name}`} />
    </div>
    <div><WBadge tone={app.enabled ? "success" : "neutral"}>{app.enabled ? "Sign-in on" : "Sign-in off"}</WBadge></div>
    <div className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold text-(--color-w-ink-soft)">Client ID</span>
      <div className="flex items-center gap-1 rounded-lg bg-(--color-w-ground) pl-3">
        <code className="min-w-0 flex-1 truncate font-mono-app text-[13px]">{app.clientId}</code>
        <button type="button" aria-label={`Copy client ID for ${app.name}`} onClick={() => onCopyId(app)} className="flex h-10 w-11 flex-none items-center justify-center text-(--color-w-ink-soft)">
          <AppIcons.COPY size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
    <div className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold text-(--color-w-ink-soft)">Redirect address</span>
      <span className="flex items-center gap-2 font-mono-app text-[13px] text-(--color-w-ink-soft)">
        <AppIcons.LINK size={14} aria-hidden="true" className="flex-none" />
        <span className="min-w-0 break-all">{app.redirectUri}</span>
      </span>
    </div>
    <div className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold text-(--color-w-ink-soft)">Can read</span>
      <div className="flex flex-wrap gap-1.5">
        {app.scopes.map((s) => (
          <span key={s} className="rounded-full bg-(--color-w-accent-soft) px-2.5 py-0.5 text-[12px] font-medium text-(--color-w-accent)">{scopeLabel(s)}</span>
        ))}
      </div>
    </div>
    <div className="mt-auto flex flex-wrap gap-2 border-t border-(--color-w-border) pt-3.5">
      <WButton variant="secondary" compact icon={<AppIcons.NEW_SECRET size={16} aria-hidden="true" />} onClick={() => onRotate(app)}>New secret</WButton>
      <WButton variant="danger-outline" compact icon={<AppIcons.REMOVE size={16} aria-hidden="true" />} onClick={() => onRemove(app)}>Remove</WButton>
    </div>
  </article>
));
