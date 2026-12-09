import { appService } from "~/container/app.singleton";
import { useAsyncData } from "~/hooks/common/use-async-data";
import { AppService } from "~/services/apps/app.service";

export function useApps() {
  const list = useAsyncData("Apps", () => appService.list(), []);
  const apps = list.data ?? [];
  return { apps, summary: AppService.summary(apps), loading: list.loading && !list.data, error: list.error, reload: list.reload };
}
