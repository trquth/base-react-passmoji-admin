import { memo, type FC } from "react";
import { useLoadingStore } from "~/stores/loading/loading.store";
import { LoadingModalWrapper } from "./LoadingModalWrapper";

/** Mounted once in the app: renders the shared loading modal from `loading.store` */
export const LoadingHost: FC = memo(() => {
  const s = useLoadingStore();
  return <LoadingModalWrapper open={s.open} title={s.title} message={s.message} steps={s.steps} slow={s.slow} done={s.done} cancelled={s.cancelled} onCancel={s.cancelAction} />;
});
