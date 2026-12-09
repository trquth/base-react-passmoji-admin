import { memo, useState, type FC, type ReactNode } from "react";
import { WButton } from "@/components/common/button";
import { WBadge } from "@/components/common/badge";
import { WSpinner } from "@/components/common/spinner";
import { WSwitch } from "@/components/common/switch";
import { WSegmented } from "@/components/common/segmented";
import { WSkeleton, WProgress, WFormAlert, WErrorBanner, WEmptyState } from "@/components/common/feedback";
import { WEmojiGrid, WMaskedCode } from "@/components/common/emoji";
import { AppIcons } from "~/constants/app-icons";
import { ColorSchema } from "~/constants/app-colors";
import { EMOJI_SET } from "~/utils/emoji-code.util";
import * as Spot from "@/components/brand/SpotIllustrations";

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <section className="flex flex-col gap-3 rounded-[14px] border border-(--color-w-border) bg-(--color-w-surface) p-5">
    <h2 className="text-[17px] font-semibold">{title}</h2>
    <div className="flex flex-wrap items-center gap-3">{children}</div>
  </section>
);

/** Development only: every common component in its states, to compare with the design boards at 1280px */
export const ComponentsPage: FC = memo(() => {
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState("all");
  const colors = Object.entries(ColorSchema).filter(([, v]) => typeof v === "string");
  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-4 p-6">
      <h1 className="text-[28px] font-bold">Components</h1>
      <Section title="Buttons">
        <WButton>Primary</WButton><WButton variant="secondary">Secondary</WButton><WButton variant="danger">Danger</WButton>
        <WButton variant="danger-outline">Danger outline</WButton><WButton disabled>Disabled</WButton><WButton pending pendingLabel="Saving…">Save</WButton><WButton compact>Compact</WButton>
      </Section>
      <Section title="Badges">
        {(["accent", "accent-solid", "success", "warning", "danger", "neutral"] as const).map((t) => <WBadge key={t} tone={t}>{t}</WBadge>)}
      </Section>
      <Section title="Loading">
        <WSpinner /><WSkeleton className="h-6 w-40" /><div className="w-60"><WProgress label="Working" /></div><div className="w-60"><WProgress label="Half" value={50} /></div>
      </Section>
      <Section title="Controls">
        <WSwitch checked={on} onChange={setOn} label="Example switch" />
        <WSegmented label="Example filter" value={seg} onChange={setSeg} options={[{ value: "all", label: "All", count: 5, tone: "accent" }, { value: "x", label: "Revoked", count: 1, tone: "danger" }]} />
      </Section>
      <Section title="Alerts">
        <div className="flex w-full flex-col gap-2"><WFormAlert tone="danger">That passcode is not right.</WFormAlert><WErrorBanner message="Something went wrong." onRetry={() => undefined} /></div>
      </Section>
      <Section title="Empty state"><WEmptyState illustration={<Spot.NoUsersIllustration />} title="No users yet" body="Add your first user." /></Section>
      <Section title="Passcode"><WEmojiGrid emojis={EMOJI_SET.slice(0, 20)} /><WMaskedCode value={EMOJI_SET.slice(0, 20).join("")} /></Section>
      <Section title="Illustrations">
        {Object.entries(Spot).map(([name, C]) => <div key={name} title={name}><C size={96} /></div>)}
      </Section>
      <Section title="Icons">
        {Object.entries(AppIcons).map(([name, I]) => <span key={name} title={name} className="flex size-9 items-center justify-center rounded-lg bg-(--color-w-ground)"><I size={20} aria-hidden="true" /></span>)}
      </Section>
      <Section title="Colors">
        {colors.map(([name, v]) => <div key={name} className="flex items-center gap-2 text-[12px]"><span className="size-6 rounded border border-(--color-w-border)" style={{ background: String(v) }} />{name}</div>)}
      </Section>
    </div>
  );
});
