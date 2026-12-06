import type { ReactNode } from 'react';
import { Modal } from './Modal';
import { Button } from '@/components/ui';
import { useToast } from './Toast';
import { copyText } from './copy';

export interface SecretModalProps {
  title: string;
  /** shown above the secret */
  intro?: ReactNode;
  /** the value to display: emoji list renders as a grid, a string in monospace */
  secret: string[] | string;
  copyLabel: string;
  doneLabel: string;
  note?: ReactNode;
  onDone: () => void;
}

/** One-time secret view. Not dismissible by scrim or Escape: the admin must acknowledge. */
export function SecretModal({ title, intro, secret, copyLabel, doneLabel, note, onDone }: SecretModalProps) {
  const say = useToast();
  const text = Array.isArray(secret) ? secret.join('') : secret;
  const copy = async () => say((await copyText(text)) ? 'Copied.' : 'Could not copy.');
  return (
    <Modal title={title}>
      {intro ? <div className="muted" style={{ fontSize: 14 }}>{intro}</div> : null}
      {Array.isArray(secret) ? (
        <div className="emoji-grid" role="group" aria-label={`${secret.length} emojis`}>
          {secret.map((e, i) => <div key={i} className="emoji-slot">{e}</div>)}
        </div>
      ) : (
        <div className="secret-box" data-testid="secret-value">{secret}</div>
      )}
      {note ? <div className="muted" style={{ fontSize: 14 }}>{note}</div> : null}
      <div className="modal-actions">
        <Button variant="secondary" onClick={copy}>{copyLabel}</Button>
        <Button onClick={onDone} data-autofocus>{doneLabel}</Button>
      </div>
    </Modal>
  );
}
