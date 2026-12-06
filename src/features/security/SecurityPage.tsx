import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, keys, type IpEntry } from '@/lib/api';
import { formatAgo, formatLifetime, minutesLeft } from '@/lib/format';
import { AppChips, Badge, Button, Field, FilterTabs } from '@/components/ui';
import { ConfirmModal, EmptyState, Modal, useBusy, useToast } from '@/components/feedback';
import { PageHeader } from '@/components/layout/PageHeader';

type Filter = 'all' | 'blocked' | 'watch' | 'trusted';
const match = (e: IpEntry, f: Filter) => f === 'all' || (f === 'blocked' ? e.state === 'temp' || e.state === 'perm' : e.state === f);
type M = { kind: 'trust' } | { kind: 'block'; ip: string } | null;

export function SecurityPage() {
  const qc = useQueryClient();
  const busy = useBusy();
  const say = useToast();
  const { data: ips = [], isSuccess } = useQuery({ queryKey: keys.ips, queryFn: api.listIps });
  const { data: settings } = useQuery({ queryKey: keys.settings, queryFn: api.getSettings });
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [m, setM] = useState<M>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: keys.ips });

  const act = useMutation({ mutationFn: ({ title, fn }: { title: string; fn: () => Promise<unknown> }) => busy(title, fn) });
  const run = async (title: string, fn: () => Promise<unknown>, toast: string) => { await act.mutateAsync({ title, fn }); await refresh(); say(toast); };

  const rules = settings?.autoblock;
  const limit = rules?.attempts ?? 5;
  const shown = ips.filter((e) => match(e, filter) && (!q.trim() || e.ip.includes(q.trim())));
  const tabs = (['all', 'blocked', 'watch', 'trusted'] as const).map((k) => ({ key: k, label: { all: 'All', blocked: 'Blocked', watch: 'Watching', trusted: 'Trusted' }[k], count: ips.filter((e) => match(e, k)).length }));

  const status = (e: IpEntry) => {
    if (e.state === 'watch') return { text: `Watching · ${e.fails} of ${limit}`, tone: 'warning' as const };
    if (e.state === 'temp') return { text: `Blocked · ${e.blockedUntil ? minutesLeft(e.blockedUntil) : 0} min left`, tone: 'danger' as const };
    if (e.state === 'perm') return { text: 'Blocked permanently', tone: 'solid-danger' as const };
    return { text: 'Trusted', tone: 'success' as const };
  };

  const actions = (e: IpEntry) => {
    const unblock = <Button key="u" small variant="secondary" onClick={() => run('Unblocking IP…', () => api.unblockIp(e.ip), `${e.ip} unblocked. Its failed attempts were reset.`)}>Unblock</Button>;
    const trust = <Button key="t" small variant="secondary" onClick={() => run('Trusting IP…', () => api.trustIp(e.ip, e.note), `${e.ip} is now trusted.`)}>Trust</Button>;
    if (e.state === 'watch') return [trust];
    if (e.state === 'temp') return [unblock, <Button key="b" small variant="danger" onClick={() => setM({ kind: 'block', ip: e.ip })}>Block permanently</Button>, trust];
    if (e.state === 'perm') return [unblock];
    return [<Button key="r" small variant="secondary" onClick={() => run('Removing trust…', () => api.removeTrust(e.ip), `Trust removed for ${e.ip}.`)}>Remove trust</Button>];
  };

  return (
    <>
      <PageHeader title="Security" helper="IP addresses with failed sign-ins. Passmoji blocks them automatically; you can unblock, block for good, or trust an address." action={<Button onClick={() => setM({ kind: 'trust' })}>Trust an IP</Button>} />
      {rules ? (
        <p className="card" style={{ margin: 0, padding: '12px 16px' }}>
          Auto-block: after {rules.attempts} failed attempts within {formatLifetime(rules.windowMin)}, an IP is blocked for {formatLifetime(rules.blockMin)}{rules.escalate ? ', doubling each time it happens again' : ''}. <Link to="/settings">Edit rules</Link>
        </p>
      ) : null}
      <section className="card" aria-labelledby="ip-h">
        <h2 id="ip-h" className="sr-only">IP addresses</h2>
        <div className="toolbar">
          <div style={{ flex: '1 1 240px', maxWidth: 320 }}><Field label="Search IP" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <FilterTabs label="Filter IPs" tabs={tabs} value={filter} onChange={setFilter} />
        </div>
        {!isSuccess ? (
          <p className="muted" role="status">Loading IP addresses…</p>
        ) : shown.length === 0 ? (
          ips.length === 0
            ? <EmptyState title="No failed sign-ins" body="When someone enters a wrong passcode, their IP address shows up here." />
            : <EmptyState title="No IPs match" body="Try another IP address, or pick another filter." action={<Button variant="secondary" onClick={() => { setQ(''); setFilter('all'); }}>Clear search</Button>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>IP address</th><th>Failed</th><th>Last attempt</th><th>Apps tried</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {shown.map((e) => {
                  const s = status(e);
                  return (
                    <tr key={e.ip}>
                      <td><span className="mono">{e.ip}</span>{e.note ? <><br /><span className="muted" style={{ fontSize: 13 }}>{e.note}</span></> : null}</td>
                      <td style={{ color: e.fails >= limit ? 'var(--danger)' : undefined, fontWeight: 600 }}>{e.fails}</td>
                      <td className="muted">{formatAgo(e.lastAttempt)}</td>
                      <td><AppChips names={e.apps} /></td>
                      <td><Badge tone={s.tone}>{s.text}</Badge></td>
                      <td><div className="actions">{actions(e)}</div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {m?.kind === 'trust' ? <TrustModal onCancel={() => setM(null)} onDone={async (ip) => { setM(null); await refresh(); say(`${ip} is now trusted.`); }} /> : null}
      {m?.kind === 'block' ? (
        <ConfirmModal title={`Block ${m.ip} permanently?`} body="Every sign-in from this address is refused until you unblock it. Everyone sharing this network, such as a mobile carrier or an office, is blocked too." actionLabel="Block permanently" onCancel={() => setM(null)}
          onConfirm={async () => { const ip = m.ip; setM(null); await run('Blocking IP…', () => api.blockIp(ip), `${ip} blocked permanently.`); }} />
      ) : null}
    </>
  );
}

function TrustModal({ onCancel, onDone }: { onCancel: () => void; onDone: (ip: string) => void | Promise<void> }) {
  const busy = useBusy();
  const [ip, setIp] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await busy('Trusting IP…', () => api.trustIp(ip, note));
      await onDone(ip.trim());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    }
  };
  return (
    <Modal title="Trust an IP" onDismiss={onCancel}>
      <p className="muted" style={{ margin: 0 }}>Sign-ins from this address are never blocked.</p>
      <form className="stack" onSubmit={submit} noValidate>
        <Field label="IP address" className="mono" value={ip} onChange={(e) => { setIp(e.target.value); setError(''); }} error={error || undefined} data-autofocus />
        <Field label="Note" hint="Optional, so you remember whose it is" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="modal-actions"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit">Trust IP</Button></div>
      </form>
    </Modal>
  );
}
