import { memo, type FC } from "react";
import { Link } from "react-router";
import { AppStyles } from "~/constants/app-styles";
import { PagePaths } from "~/constants/app-constants";
import { WEmptyState } from "@/components/common/feedback";
import { NoResultsIllustration } from "~/components/brand/SpotIllustrations";

export const NotFoundPage: FC = memo(() => (
  <div className={AppStyles.PAGE}>
    <div className={AppStyles.CARD}>
      <WEmptyState
        illustration={<NoResultsIllustration />} title="Page not found" body="This address does not lead anywhere in Passmoji Admin."
        action={<Link to={PagePaths.USERS} className="inline-flex min-h-11 items-center rounded-[10px] bg-(--color-w-accent) px-[18px] font-semibold text-white">Go to Users</Link>}
      />
    </div>
  </div>
));
