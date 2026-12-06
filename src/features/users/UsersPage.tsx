import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, keys, type ClientApp, type TokenResult, type User } from '@/lib/api';
import { isValidEmail } from '@/lib/api/validate';
import { formatLeft, formatLifetime } from '@/lib/format';
import { Badge, Button, Field, FilterTabs, AppChips } from '@/components/ui';
import { ConfirmModal, EmptyState, Modal, SecretModal, useBusy, useToast } from '@/components/feedback';
import { PageHeader } from '@/components/layout/PageHeader';

type Filter = 'all' | 'active' | 'none' | 'revoked';
const BADGE: Record<User['state'], { label: string; tone: 'success' | 'neutral' | 'danger' | 'warning' }> = {
  active: { label: 'Active token', tone: 'success' },
  none: { label: 'No token', tone: 'neutral' },
  revoked: { label: 'Revoked', tone: 'danger' },
  expired: { label: 'Expired', tone: 'warning' },
};
const inFilter = (u: User, f: Filter) => f === 'all' || (f === 'none' ? u.state === 'none' || u.state === 'expired' : u.state === f);

type Modal_ = { kind: 'add' } | { kind: 'token'; result: TokenResult; user: User } | { kind: 'revoke'; user: User } | null;

export function UsersPage() {
  const qc = useQueryClient();
  const busy = useBusy();
  const say = useToast();
  const { data: users = [], isSuccess } = useQuery({ queryKey: keys.users, queryFn: api.listUsers });
  const { data: apps = [] } = useQuery({ queryKey: keys.apps, queryFn: api.listApps });
  const appName = (id: string) => apps.find((a) => a.id === id)?.name ?? id;
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [modal, setModal] = useState<Modal_>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: keys.users });
  const issue = useMutation({ mutationFn: (id: string) => busy('Generating token…', () => api.issueToken(id)) });
  const revoke = useMutation({ mutationFn: (id: string) => busy('Revoking token…', () => api.revokeToken(id)) });

  const query = q.trim().toLowerCase();
  const matching = useMemo(() => users.filter((u) => !query || u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)), [users, query]);
  const shown = matching.filter((u) => inFilter(u, filter));
  const tabs = (['all', 'active', 'none', 'revoked'] as const).map((k) => ({
    key: k, label: { all: 'All', active: 'Active token', none: 'No token', revoked: 'Revoked' }[k], count: users.filter((u) => inFilter(u, k)).length,
  }));

  const generate = async (u: User) => {
    const result = await issue.mutateAsync(u.id);
    await refresh();
    setModal({ kind: 'token', result, user: u });
  };

  return (
    <>
      <PageHeader title="Users" helper="Add people, give them a sign-in token, and revoke a token at any time." action={<Button onClick={() => setModal({ kind: 'add' })}>Add user</Button>} />
      <section className="card" aria-labelledby="user-list">
        <h2 id="user-list" className="sr-only">User list</h2>
        <div className="toolbar">
          <div style={{ flex: '1 1 260px', maxWidth: 360 }}>
            <Field label="Search users" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" />
          </div>
          <FilterTabs label="Filter users" tabs={tabs} value={filter} onChange={setFilter} />
        </div>
        {!isSuccess ? (
          <p className="muted" role="status">Loading users…</p>
        ) : shown.length === 0 ? (
          <EmptyState title="No users match" body="Try another name or email, or clear the filter." action={<Button variant="secondary" onClick={() => { setQ(''); setFilter('all'); }}>Clear search</Button>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>User</th><th>Apps</th><th>Token</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {shown.map((u) => {
                  const b = BADGE[u.state];
                  const soon = u.soon;
                  return (
                    <tr key={u.id}>
                      <td><span className="row"><span className="avatar" aria-hidden="true">{u.name.charAt(0)}</span><span><strong>{u.name}</strong><br /><span className="muted">{u.email}</span></span></span></td>
                      <td><AppChips names={u.appIds.map(appName)} /></td>
                      <td style={{ fontSize: 18 }}>{u.state === 'none' ? <span className="muted" style={{ fontSize: 14 }}>No token yet</span> : u.tokenMasked || <span className="muted" style={{ fontSize: 14 }}>Hidden</span>}{u.state === 'expired' ? <span className="muted" style={{ fontSize: 14 }}> Expired</span> : null}</td>
                      <td style={soon ? { color: 'var(--warning)', fontWeight: 600 } : undefined}>{u.state === 'active' && u.expiresAt ? formatLeft(u.expiresAt) : '—'}</td>
                      <td><Badge tone={b.tone}>{b.label}</Badge></td>
                      <td>
                        <div className="actions">
                          <Button small variant="secondary" onClick={() => generate(u)}>{u.state === 'active' ? 'New token' : 'Generate token'}</Button>
                          {u.state === 'active' ? <Button small variant="danger" onClick={() => setModal({ kind: 'revoke', user: u })}>Revoke</Button> : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal?.kind === 'add' ? (
        <AddUserModal
          apps={apps}
          onCancel={() => setModal(null)}
          onCreated={async (user, token) => { await refresh(); setModal(token ? { kind: 'token', result: token, user } : null); if (!token) say('User added.'); }}
        />
      ) : null}
      {modal?.kind === 'token' ? (
        <SecretModal
          title={`Token for ${modal.user.name}`}
          intro={<>{modal.user.email} · expires after {formatLifetime(modal.result.lifetimeMin)}</>}
          secret={modal.result.token}
          copyLabel="Copy token"
          doneLabel="Done"
          note={modal.result.replaced ? 'The previous token for this user no longer works.' : 'This is the only time the full token is shown.'}
          onDone={() => setModal(null)}
        />
      ) : null}
      {modal?.kind === 'revoke' ? (
        <ConfirmModal
          title={`Revoke token for ${modal.user.name}?`}
          body="They can’t sign in with this token any more. You can make a new one at any time."
          actionLabel="Revoke token"
          onCancel={() => setModal(null)}
          onConfirm={async () => { const u = modal.user; setModal(null); await revoke.mutateAsync(u.id); await refresh(); say(`Token for ${u.name} revoked.`); }}
        />
      ) : null}
    </>
  );
}

function AddUserModal({ apps, onCancel, onCreated }: { apps: ClientApp[]; onCancel: () => void; onCreated: (u: User, t: TokenResult | null) => void | Promise<void> }) {
  const busy = useBusy();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [picked, setPicked] = useState<string[] | null>(null);
  const appIds = picked ?? apps.map((a) => a.id);
  const [gen, setGen] = useState(true);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Enter a name.');
    if (!isValidEmail(email)) return setError('Enter a valid email address.');
    if (appIds.length === 0) return setError('Pick at least one app.');
    try {
      const r = await busy('Adding user…', () => api.createUser({ name, email, appIds, generateToken: gen }));
      await onCreated(r.user, r.token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    }
  };
  const toggle = (id: string) => setPicked(appIds.includes(id) ? appIds.filter((x) => x !== id) : [...appIds, id]);

  return (
    <Modal title="Add user" onDismiss={onCancel}>
      <form className="stack" onSubmit={submit} noValidate>
        <Field label="Full name" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} data-autofocus />
        <Field label="Email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error || undefined} />
        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Apps they can sign in to</legend>
          {apps.map((a) => (
            <label key={a.id} className="check"><input type="checkbox" checked={appIds.includes(a.id)} onChange={() => toggle(a.id)} />{a.name}</label>
          ))}
        </fieldset>
        <label className="check"><input type="checkbox" checked={gen} onChange={(e) => setGen(e.target.checked)} />Generate a token now</label>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button type="submit">Add user</Button>
        </div>
      </form>
    </Modal>
  );
}
