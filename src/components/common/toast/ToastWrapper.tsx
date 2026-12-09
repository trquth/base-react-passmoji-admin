import { Toaster, toast } from "sonner";
import { AppIcons } from "~/constants/app-icons";
import { AppConstants } from "~/constants/app-constants";
import { PageZIndex } from "~/constants/app-styles";

type ToastKind = "success" | "error";

/** One toast at a time, bottom centre, 3.2 s, above modals (z-index 60) */
export function showToast(message: string, kind: ToastKind = "success"): void {
  toast.dismiss();
  toast.custom(
    (id) => (
      <div
        role={kind === "error" ? "alert" : "status"}
        className="flex max-w-[calc(100vw-48px)] items-center gap-2.5 rounded-xl bg-(--color-w-ink) px-4 py-3 text-[14px] text-white shadow-[0_10px_30px_rgba(18,21,28,0.3)]"
      >
        {kind === "error" ? <AppIcons.ALERT_FORM size={18} aria-hidden="true" className="flex-none text-(--color-w-danger-soft)" /> : <AppIcons.CHECK_CIRCLE size={18} aria-hidden="true" className="flex-none text-(--color-w-toast-check)" />}
        <span>{message}</span>
        <button type="button" aria-label="Dismiss" onClick={() => toast.dismiss(id)} className="ml-1 flex size-8 flex-none items-center justify-center rounded-lg hover:bg-white/10">
          <AppIcons.CLOSE size={16} aria-hidden="true" />
        </button>
      </div>
    ),
    { duration: AppConstants.TOAST_MS },
  );
}

export function AppToaster() {
  return <Toaster position="bottom-center" offset={24} style={{ zIndex: PageZIndex.TOAST }} />;
}
