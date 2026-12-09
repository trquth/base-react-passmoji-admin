import { memo, type FC } from "react";
import { FailedIllustration } from "~/components/brand/SpotIllustrations";
import { WButton } from "@/components/common/button";
import { WEmptyState } from "@/components/common/feedback";

export const ErrorPage: FC = memo(() => (
  <div className="flex min-h-screen items-center justify-center p-6">
    <div role="alert" className="w-full max-w-lg rounded-[14px] border border-(--color-w-border) bg-(--color-w-surface)">
      <WEmptyState illustration={<FailedIllustration />} title="Something went wrong." body="Reload the page to try again." action={<WButton onClick={() => window.location.reload()}>Reload</WButton>} />
    </div>
  </div>
));
