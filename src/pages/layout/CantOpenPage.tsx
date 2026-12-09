import { memo, type FC } from "react";
import { Link } from "react-router";
import { AppStyles } from "~/constants/app-styles";
import { PagePaths } from "~/constants/app-constants";
import { WEmptyState } from "@/components/common/feedback";
import { ShieldCheckIllustration } from "~/components/brand/SpotIllustrations";

export const CantOpenPage: FC = memo(() => (
  <div className={AppStyles.PAGE}>
    <div className={AppStyles.CARD}>
      <WEmptyState
        illustration={<ShieldCheckIllustration />} title="You can't open this page" body="Only an owner can manage apps, security and settings."
        action={<Link to={PagePaths.USERS} className="inline-flex min-h-11 items-center rounded-[10px] bg-(--color-w-accent) px-[18px] font-semibold text-white">Go to Users</Link>}
      />
    </div>
  </div>
));
