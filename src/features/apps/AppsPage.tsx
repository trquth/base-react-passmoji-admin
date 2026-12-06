import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, keys, type ClientApp, type Platform, type Scope } from '@/lib/api';
import { Button, Chip, Field, Switch, Badge } from '@/components/ui';
import { ConfirmModal, copyText, EmptyState, Modal, SecretModal, useBusy, useToast } from '@/components/feedback';
import { PageHeader } from '@/components/layout/PageHeader';

const SCOPE_NAMES: Record<Scope, string> = { profile: 'Basic profile', email: 'Email' };
const PLATFORMS: Platform[] = ['macOS app', 'Web', 'iOS', 'Android'];

type M =
  | { kind: 'add' }
  | { kind: 'secret'; app: ClientApp; secret: string }
  | { kind: 'rotate' | 'disable' | 'remove'; app: ClientApp }
  | null;

export function AppsPage() {
  const qc = useQueryClient();
  const busy = useBusy();
  const say = useToast();
  const { data: apps = [], isSuccess } = useQuery({ queryKey: keys.apps, queryFn: api.listApps });
  const [m, setM] = useState<M>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: keys.apps });

  const enable = useMutation({ mutationFn: ({ id, on }: { id: string; on: boolean }) => busy(on ? 'Turning on sign-in…' : 'Turning off sign-in…', () => api.setAppEnabled(id, on)) });
  const rotate = useMutation({ mutationFn: (id: string) => busy('Making a new secret…', () => api.rotateSecret(id)) });
  const remove = useMutation({ mutationFn: (id: string) => busy('Removing app…', () => api.removeApp(id)) });

  const on = apps.filter((a) => a.enabled).length;
  const toggle = async (a: ClientApp, next: boolean) => {
    if (!next) return setM({ kind: 'disable', app: a });
    await enable.mutateAsync({ id: a.id, on: true });
    await refresh();
    say(`Sign-in turned on for ${a.name}.`);
  };
  const copy = async (text: string, label: string) => say((await copyText(text)) ? `${label} copied.` : 'Could not copy.');

  return (
    <>
      <PageHeader title="Supported apps" helper="Apps that let people sign in with Passmoji. Turn sign-in on or off, manage keys and redirect addresses." action={<Button onClick={() => setM({ kind: 'add' })}>Add app</Button>} />
      {isSuccess && apps.length === 0 ? (
        <section className="card"><EmptyState title="No apps yet" body="Add your first app to let people sign in to it with a Passmoji code." action={<Button onClick={() => setM({ kind: 'add' })}>Add app</Button>} /></section>
      ) : (
        <>
          <p className="muted" style={{ margin: 0 }}>{apps.length} apps · sign-in on for {on}, off for {apps.length - on}</p>
          <div className="app-grid">
            {apps.map((a) => (
              <section key={a.id} className="card stack" aria-label={a.name}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="row">
                    <span className="app-tile-lg" aria-hidden="true" style={{ background: a.enabled ? 'var(--navy-700)' : 'var(--disabled-grey)' }}>{a.name.charAt(0)}</span>
                    <span><strong>{a.name}</strong><br /><span className="muted" style={{ fontSize: 13 }}>{a.platform}</span></span>
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    <Badge tone={a.enabled ? 'success' : 'neutral'}>{a.enabled ? 'Sign-in on' : 'Sign-in off'}</Badge>
                    <Switch checked={a.enabled} onChange={(v) => toggle(a, v)} label={`Sign-in for ${a.name}`} />
                  </span>
                </div>
                <dl className="kv">
                  <dt>Client ID</dt>
                  <dd className="row" style={{ gap: 6 }}><code className="mono">{a.clientId}</code><Button small variant="secondary" aria-label={`Copy client ID of ${a.name}`} onClick={() => copy(a.clientId, 'Client ID')}>Copy</Button></dd>
                  <dt>Redirect address</dt><dd className="mono">{a.redirectUri}</dd>
                  <dt>Can read</dt><dd className="actions">{a.scopes.map((s) => <Badge key={s} tone="navy">{SCOPE_NAMES[s]}</Badge>)}</dd>
                </dl>
                <div className="actions">
                  <Button small variant="secondary" onClick={() => setM({ kind: 'rotate', app: a })}>New secret</Button>
                  <Button small variant="danger" onClick={() => setM({ kind: 'remove', app: a })}>Remove</Button>
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      {m?.kind === 'add' ? <AddAppModal onCancel={() => setM(null)} onCreated={async (app, secret) => { await refresh(); setM({ kind: 'secret', app, secret }); }} /> : null}
      {m?.kind === 'secret' ? (
        <SecretModal title="Client secret" intro={<>Save the secret for {m.app.name}. Put it in the app’s settings.</>} secret={m.secret} copyLabel="Copy secret" doneLabel="I saved it" note="This is the only time the full secret is shown." onDone={() => setM(null)} />
      ) : null}
      {m?.kind === 'disable' ? (
        <ConfirmModal title={`Turn off sign-in for ${m.app.name}?`} body={`People can’t sign in to ${m.app.name} with Passmoji until you turn it back on. Anyone signed in now is signed out.`} actionLabel="Turn off sign-in" onCancel={() => setM(null)}
          onConfirm={async () => { const a = m.app; setM(null); await enable.mutateAsync({ id: a.id, on: false }); await refresh(); say(`Sign-in turned off for ${a.name}.`); }} />
      ) : null}
      {m?.kind === 'rotate' ? (
        <ConfirmModal title={`Make a new secret for ${m.app.name}?`} body={`The current secret stops working right away. Update ${m.app.name} with the new secret or its sign-in will fail.`} actionLabel="Make new secret" onCancel={() => setM(null)}
          onConfirm={async () => { const a = m.app; const r = await rotate.mutateAsync(a.id); setM({ kind: 'secret', app: a, secret: r.secret }); }} />
      ) : null}
      {m?.kind === 'remove' ? (
        <ConfirmModal title={`Remove ${m.app.name}?`} body="The app loses its client ID and secret, and nobody can sign in to it with Passmoji. Users and their tokens are kept. This can’t be undone." actionLabel="Remove app" onCancel={() => setM(null)}
          onConfirm={async () => { const a = m.app; setM(null); await remove.mutateAsync(a.id); await refresh(); say(`${a.name} removed.`); }} />
      ) : null}
    </>
  );
}

function AddAppModal({ onCancel, onCreated }: { onCancel: () => void; onCreated: (a: ClientApp, secret: string) => void | Promise<void> }) {
  const busy = useBusy();
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<Platform>('Web');
  const [redirect, setRedirect] = useState('');
  const [scopes, setScopes] = useState<Scope[]>(['profile', 'email']);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const r = await busy('Adding app…', () => api.createApp({ name, platform, redirectUri: redirect, scopes }));
      await onCreated(r.app, r.secret);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    }
  };
  const flip = (s: Scope) => setScopes(scopes.includes(s) ? scopes.filter((x) => x !== s) : [...scopes, s]);

  return (
    <Modal title="Add app" onDismiss={onCancel}>
      <form className="stack" onSubmit={submit} noValidate>
        <Field label="App name" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} data-autofocus />
        <div role="group" aria-label="Platform" className="field">
          <span style={{ fontWeight: 600 }}>Platform</span>
          <div className="chips">{PLATFORMS.map((p) => <Chip key={p} selected={platform === p} onClick={() => setPlatform(p)}>{p}</Chip>)}</div>
        </div>
        <Field label="Redirect address" value={redirect} onChange={(e) => { setRedirect(e.target.value); setError(''); }} className="mono"
          hint="Where Passmoji sends people after they sign in. Use https:// or your app’s own scheme, like dicto://" error={error || undefined} />
        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>The app can read</legend>
          {(Object.keys(SCOPE_NAMES) as Scope[]).map((s) => <label key={s} className="check"><input type="checkbox" checked={scopes.includes(s)} onChange={() => flip(s)} />{SCOPE_NAMES[s]}</label>)}
        </fieldset>
        <div className="modal-actions"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit">Add app</Button></div>
      </form>
    </Modal>
  );
}
