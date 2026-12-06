import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { BusyProvider, ConfirmModal, EmptyState, SecretModal, ToastProvider, TOAST_MS, useBusy, useToast } from '.';

describe('feedback-ui', () => {
  it('confirm: Escape cancels without running the action', async () => {
    const onConfirm = vi.fn(); const onCancel = vi.fn();
    render(<ConfirmModal title="Remove X?" body="Gone." actionLabel="Remove" onConfirm={onConfirm} onCancel={onCancel} />);
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirm: focus starts on the safe button and returns to trigger', async () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return (<><button onClick={() => setOpen(true)}>open</button>{open && <ConfirmModal title="T" body="b" actionLabel="Do" onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />}</>);
    }
    render(<Host />);
    const trigger = screen.getByText('open');
    await userEvent.click(trigger);
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
  });

  it('secret modal ignores Escape and scrim', async () => {
    const onDone = vi.fn();
    render(<ToastProvider><SecretModal title="Secret" secret="pm_sk_1" copyLabel="Copy secret" doneLabel="I saved it" onDone={onDone} /></ToastProvider>);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'I saved it' }));
    expect(onDone).toHaveBeenCalled();
  });

  it('toast replaces and expires', () => {
    vi.useFakeTimers();
    function T() { const say = useToast(); return <><button onClick={() => say('One.')}>a</button><button onClick={() => say('Two.')}>b</button></>; }
    render(<ToastProvider><T /></ToastProvider>);
    act(() => { screen.getByText('a').click(); });
    act(() => { vi.advanceTimersByTime(2000); screen.getByText('b').click(); });
    expect(screen.getByText('Two.')).toBeInTheDocument();
    expect(screen.queryByText('One.')).toBeNull();
    act(() => { vi.advanceTimersByTime(TOAST_MS - 1); });
    expect(screen.getByText('Two.')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2); });
    expect(screen.queryByText('Two.')).toBeNull();
    vi.useRealTimers();
  });

  it('busy shows loading modal then slow message', async () => {
    vi.useFakeTimers();
    let resolve!: () => void;
    function B() { const run = useBusy(); return <button onClick={() => run('Generating token…', () => new Promise<void>((r) => { resolve = r; }))}>go</button>; }
    render(<BusyProvider slowMs={1000}><B /></BusyProvider>);
    act(() => { screen.getByText('go').click(); });
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Generating token…')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1001); });
    expect(screen.getByText(/taking longer than usual/)).toBeInTheDocument();
    await act(async () => { resolve(); });
    expect(screen.queryByRole('dialog')).toBeNull();
    vi.useRealTimers();
  });

  it('empty state renders title, body and action', () => {
    render(<EmptyState title="No apps yet" body="Add one." action={<button>Add app</button>} />);
    expect(screen.getByText('No apps yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add app' })).toBeInTheDocument();
  });
});
