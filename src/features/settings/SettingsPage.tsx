import { useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, keys, type Settings } from '@/lib/api';
import { Button, ChoiceGroup } from '@/components/ui';
import { ConfirmModal, SecretModal, useBusy, useToast } from '@/components/feedback';
import { PageHeader } from '@/components/layout/PageHeader';

export function SettingsPage() {
  const { data } = useQuery({ queryKey: keys.settings, queryFn: api.getSettings });
  return (
    <>
      <PageHeader title="Settings" helper="How tokens, auto-blocking and your admin sign-in work. Each section saves on its own." />
      {data ? <SettingsForm settings={data} /> : null}
    </>
  );
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function Section<K extends keyof Settings>({ id, title, intro, section, saved, draft, children }: { id: string; title: string; intro: string; section: K; saved: Settings[K]; draft: Settings[K]; children: ReactNode }) {
  const qc = useQueryClient();
  const busy = useBusy();
  const say = useToast();
  const save = useMutation({
    mutationFn: () => busy('Saving…', () => api.saveSettings(section, draft)),
    onSuccess: (next) => { qc.setQueryData(keys.settings, next); qc.invalidateQueries({ queryKey: keys.settings }); say(`${title} saved.`); },
  });
  const dirty = !same(saved, draft);
  return (
    <section className="card stack" aria-labelledby={id}>
      <div><h2 id={id} className="card-title">{title}</h2><p className="muted" style={{ margin: 0, fontSize: 14 }}>{intro}</p></div>
      {children}
      <div><Button disabled={!dirty} onClick={() => save.mutate()} aria-label={`Save ${title}`}>Save</Button></div>
    </section>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const busy = useBusy();
  const [tokens, setTokens] = useState(settings.tokens);
  const [auto, setAuto] = useState(settings.autoblock);
  const [admin, setAdmin] = useState(settings.admin);
  const [confirm, setConfirm] = useState(false);
  const [passcode, setPasscode] = useState<string[] | null>(null);

  const regenerate = useMutation({ mutationFn: () => busy('Making a new passcode…', api.regenerateAdminPasscode) });

  return (
    <div className="stack" style={{ gap: 20, maxWidth: 820 }}>
      <Section id="s-tokens" title="Tokens" intro="Applies to tokens generated from now on." section="tokens" saved={settings.tokens} draft={tokens}>
        <ChoiceGroup label="Token lifetime" value={tokens.lifetimeMin} onChange={(v) => setTokens({ lifetimeMin: v })} hint="A token stops working this long after it is generated."
          options={[{ value: 15, label: '15 minutes' }, { value: 60, label: '1 hour' }, { value: 1440, label: '24 hours' }]} />
        <div className="field"><span style={{ fontWeight: 600 }}>Token format</span><span style={{ fontWeight: 400, color: 'var(--text)' }}>20 emojis from a set of 30</span><span className="field-hint">Fixed, so every app can read it.</span></div>
      </Section>

      <Section id="s-auto" title="Auto-block rules" intro="Trusted IPs are never blocked. Changes apply to new failed attempts." section="autoblock" saved={settings.autoblock} draft={auto}>
        <ChoiceGroup label="Block after" value={auto.attempts} onChange={(v) => setAuto({ ...auto, attempts: v })} options={[{ value: 3, label: '3 failed attempts' }, { value: 5, label: '5 failed attempts' }, { value: 10, label: '10 failed attempts' }]} />
        <ChoiceGroup label="Counted within" value={auto.windowMin} onChange={(v) => setAuto({ ...auto, windowMin: v })} options={[{ value: 5, label: '5 minutes' }, { value: 15, label: '15 minutes' }, { value: 60, label: '1 hour' }]} />
        <ChoiceGroup label="Block for" value={auto.blockMin} onChange={(v) => setAuto({ ...auto, blockMin: v })} options={[{ value: 15, label: '15 minutes' }, { value: 60, label: '1 hour' }, { value: 1440, label: '24 hours' }]} />
        <label className="check"><input type="checkbox" checked={auto.escalate} onChange={(e) => setAuto({ ...auto, escalate: e.target.checked })} />Double the block time each time the same IP is blocked again</label>
      </Section>

      <Section id="s-admin" title="Admin account" intro="Only affects your own sign-in to Passmoji Admin." section="admin" saved={settings.admin} draft={admin}>
        <ChoiceGroup label="Sign out after inactivity" value={admin.idleMin} onChange={(v) => setAdmin({ idleMin: v })} options={[{ value: 15, label: '15 minutes' }, { value: 30, label: '30 minutes' }, { value: 60, label: '1 hour' }, { value: 0, label: 'Never' }]} />
        <div className="field">
          <span style={{ fontWeight: 600 }}>Admin passcode</span>
          <div><Button variant="secondary" onClick={() => setConfirm(true)}>Make a new admin passcode</Button></div>
          <span className="field-hint">Your current passcode stops working once you make a new one.</span>
        </div>
      </Section>

      {confirm ? (
        <ConfirmModal title="Make a new admin passcode?" body="Your current passcode stops working right away. You stay signed in on this device, but every other device is signed out." actionLabel="Make new passcode" onCancel={() => setConfirm(false)}
          onConfirm={async () => { setConfirm(false); const r = await regenerate.mutateAsync(); setPasscode(r.passcode); }} />
      ) : null}
      {passcode ? (
        <SecretModal title="Your new admin passcode" intro="Save it somewhere safe before you close this." secret={passcode} copyLabel="Copy passcode" doneLabel="I’ve saved it" note="This is the only time the full passcode is shown." onDone={() => setPasscode(null)} />
      ) : null}
    </div>
  );
}
