import { Logo } from '@/components/ui';
import { Button } from '@/components/ui';

export interface LoadingStep { label: string; done: boolean; current: boolean }
export interface LoadingModalProps {
  title: string;
  message?: string;
  steps?: LoadingStep[];
  slow?: boolean;
  onClose?: () => void;
}

export function LoadingModal({ title, message = 'This only takes a moment.', steps, slow, onClose }: LoadingModalProps) {
  return (
    <div className="scrim">
      <div role="dialog" aria-modal="true" aria-busy={!slow} aria-labelledby="pl-t" aria-describedby="pl-d" className="modal modal-narrow">
        <Logo size={64} tone="navy" animated />
        <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h3 id="pl-t">{title}</h3>
          <p id="pl-d" className="muted" style={{ margin: 0, fontSize: 14 }}>
            {slow ? 'This is taking longer than usual. You can close this and try again.' : message}
          </p>
        </div>
        {steps ? (
          <ol className="steps">
            {steps.map((s) => (
              <li key={s.label} aria-current={s.current ? 'step' : undefined} style={{ fontWeight: s.current ? 600 : 400 }}>
                {s.done ? '✓ ' : s.current ? '… ' : '○ '}{s.label}
              </li>
            ))}
          </ol>
        ) : null}
        {slow && onClose ? <Button variant="secondary" onClick={onClose} data-autofocus>Close</Button> : null}
      </div>
    </div>
  );
}
