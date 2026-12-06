import { Modal } from './Modal';
import { Button } from '@/components/ui';

export interface ConfirmModalProps {
  title: string;
  body: string;
  actionLabel: string;
  cancelLabel?: string;
  /** danger-styled action (default true) */
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({ title, body, actionLabel, cancelLabel = 'Cancel', danger = true, onConfirm, onCancel }: ConfirmModalProps) {
  return (
    <Modal title={title} onDismiss={onCancel} describedBy="confirm-body">
      <p id="confirm-body" className="muted" style={{ margin: 0 }}>{body}</p>
      <div className="modal-actions">
        <Button variant="secondary" onClick={onCancel} data-autofocus>{cancelLabel}</Button>
        <Button variant={danger ? 'danger-solid' : 'primary'} onClick={onConfirm}>{actionLabel}</Button>
      </div>
    </Modal>
  );
}
