import { memo, useEffect, useState, type FC } from "react";
import { WModal } from "@/components/common/modal";
import { WField, WInput } from "@/components/common/input";
import { WFormAlert } from "@/components/common/feedback";
import { WButton } from "@/components/common/button";

export const TrustIpModal: FC<{ open: boolean; error: string | null; onClearError: () => void; onCancel: () => void; onSubmit: (ip: string, note: string) => void }> = memo(({ open, error, onClearError, onCancel, onSubmit }) => {
  const [ip, setIp] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { if (open) { setIp(""); setNote(""); } }, [open]);
  return (
    <WModal open={open} onClose={onCancel} title="Trust an IP" description="Sign-ins from this address are never blocked." showClose width={460}>
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onSubmit(ip, note); }}>
        <WField label="IP address">
          <WInput mono value={ip} onChange={(e) => { setIp(e.target.value); onClearError(); }} autoComplete="off" spellCheck={false} placeholder="e.g. 203.0.113.10" />
        </WField>
        <WField label="Note" hint="Optional, so you remember whose it is">
          <WInput value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} autoComplete="off" />
        </WField>
        {error && <WFormAlert>{error}</WFormAlert>}
        <div className="flex flex-wrap justify-end gap-2">
          <WButton variant="secondary" onClick={onCancel}>Cancel</WButton>
          <WButton type="submit">Trust IP</WButton>
        </div>
      </form>
    </WModal>
  );
});
