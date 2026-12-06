import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Icon, Logo } from '@/components/ui';
import { useBusy } from '@/components/feedback';
import { api, ApiError } from '@/lib/api';
import { useSession } from './session';

/** Seam for tests; the real thing leaves the page for the app's redirect address. */
export const external = { go: (url: string) => window.location.assign(url) };

type View = 'form' | 'done';

export function LoginPage() {
  const [params] = useSearchParams();
  const clientId = params.get('app'); // the app's client ID
  const adminMode = !clientId;
  const navigate = useNavigate();
  const loc = useLocation();
  const { signIn } = useSession();
  const busy = useBusy();

  const [doneMsg, setDoneMsg] = useState('');
  const appName = adminMode ? 'Passmoji Admin' : 'An app';
  const [code, setCode] = useState('');
  const [show, setShow] = useState(false);
  const [view, setView] = useState<View>('form');
  const [error, setError] = useState<{ left: number; pause?: number; message?: string } | null>(null);
  const [blockedMin, setBlockedMin] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const ready = code.trim().length > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    try {
      if (adminMode) {
        await busy('Signing you in…', () => signIn(code));
        setView('done');
        const to = (loc.state as { from?: string } | null)?.from ?? '/users';
        timer.current = setTimeout(() => navigate(to, { replace: true }), 600);
      } else {
        const r = await busy('Signing you in…', () => api.verifyPasscode(clientId, code));
        setDoneMsg(r.message);
        setView('done');
        timer.current = setTimeout(() => external.go(r.redirect), 1200);
      }
    } catch (err) {
      setCode('');
      if (err instanceof ApiError && err.code === 'blocked') setBlockedMin(err.data.waitMin ?? 15);
      else if (err instanceof ApiError && err.code === 'wrong') setError({ left: err.data.attemptsLeft ?? 0, pause: err.data.pauseMin });
      else if (err instanceof ApiError) setError({ left: -1, pause: 0, message: err.message });
      else setError({ left: -1, pause: 0 });
    }
  };

  const letter = adminMode ? 'P' : 'A';
  const doneLine = adminMode ? 'Opening Passmoji Admin…' : doneMsg;
  const help = adminMode ? 'Lost your admin passcode? Ask the person who runs Passmoji to make a new one.' : 'No passcode, or yours has expired? Ask your Passmoji admin for a new one.';

  return (
    <div className="login">
      <aside className="login-side on-navy">
        <svg className="pattern" aria-hidden="true" width="100%" height="100%">
          <defs><pattern id="pmdots" width="56" height="56" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3.4" fill="var(--white)" /><circle cx="36" cy="8" r="3.4" fill="var(--white)" /><circle cx="36" cy="36" r="3.4" fill="var(--white)" /><circle cx="8" cy="36" r="2" fill="var(--white)" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#pmdots)" />
        </svg>
        <div className="row"><Logo size={36} /><strong style={{ fontSize: 20 }}>Passmoji</strong></div>
        <div className="login-big">
          <h2>One passcode for every app you use.</h2>
          <p>Sign in once with Passmoji and pick up where you left off.</p>
        </div>
        <div className="login-big" aria-hidden="true" />
      </aside>
      <main className="login-main">
        <div className="login-form">
          <span className="row" style={{ gap: 8, fontSize: 14, color: 'var(--text-2)' }}>
            <span className="app-tile" aria-hidden="true">{letter}</span>{appName}
          </span>

          {view === 'done' ? (
            <div role="status" className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '16px 0' }}>
              <svg width="160" height="120" viewBox="0 0 160 120" role="img" aria-label="Illustration: a shield with a check mark">
                <ellipse cx="80" cy="64" rx="64" ry="46" fill="var(--navy-50)" />
                <path d="M80 20l30 11v22c0 20-13 36-30 43-17-7-30-23-30-43V31z" fill="var(--white)" stroke="var(--navy-700)" strokeWidth="3" strokeLinejoin="round" />
                <path d="M67 58l9 9 18-18" fill="none" stroke="var(--navy-700)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="114" cy="30" r="15" fill="var(--success)" />
                <path d="M107.5 30l4.5 4.5 8.5-8.5" fill="none" stroke="var(--white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h1 style={{ margin: 0, fontSize: 22 }}>You’re signed in</h1>
              <p className="muted" style={{ margin: 0 }}>{doneLine}</p>
            </div>
          ) : (
            <form className="stack" style={{ gap: 20 }} onSubmit={submit} noValidate>
              <div>
                <h1 style={{ margin: 0, fontSize: 28 }}>Sign in</h1>
                <p className="muted" style={{ margin: '4px 0 0' }}>Use the passcode your Passmoji admin sent you.</p>
              </div>

              {error && blockedMin === null ? (
                <div role="alert" className="alert">
                  <Icon name="alert" size={18} />
                  <span>
                    {error.left >= 0
                      ? `That passcode is wrong or has expired. ${error.left} ${error.left === 1 ? 'attempt' : 'attempts'} left before sign-in is paused${error.pause ? ` for ${error.pause} minutes` : ''}.`
                        : (error.message ?? 'Something went wrong. Try again.')}
                  </span>
                </div>
              ) : null}

              {blockedMin !== null ? (
                <div role="alert" className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 8 }}>
                  <svg width="160" height="120" viewBox="0 0 160 120" role="img" aria-label="Illustration: an hourglass with an orange clock">
                    <ellipse cx="80" cy="64" rx="64" ry="46" fill="var(--navy-50)" />
                    <path d="M62 25c0 21 14 27 14 35s-14 14-14 35h36c0-21-14-27-14-35s14-14 14-35z" fill="var(--white)" stroke="var(--navy-700)" strokeWidth="3" strokeLinejoin="round" />
                    <rect x="54" y="17" width="52" height="8" rx="4" fill="var(--navy-700)" /><rect x="54" y="95" width="52" height="8" rx="4" fill="var(--navy-700)" />
                    <circle cx="114" cy="32" r="15" fill="var(--warning)" /><path d="M114 24.5V32l5 3" fill="none" stroke="var(--white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div style={{ fontWeight: 600, fontSize: 17 }}>Sign-in is paused for a while</div>
                  <div className="muted" style={{ fontSize: 14 }}>
                    Too many wrong passcodes came from this network. {blockedMin > 0 ? `Try again in ${blockedMin} ${blockedMin === 1 ? 'minute' : 'minutes'}.` : ''} If you think this is a mistake, ask your Passmoji admin.
                  </div>
                </div>
              ) : (
                <div className="stack" style={{ gap: 16 }}>
                  <div className="field">
                    <label htmlFor="passcode">Passcode</label>
                    <span className="pw-wrap">
                      <input
                        id="passcode" className="input input-lg" type={show ? 'text' : 'password'} value={code}
                        onChange={(e) => { setCode(e.target.value); setError(null); }}
                        autoComplete="one-time-code" autoCapitalize="off" spellCheck={false}
                        aria-describedby="code-hint" aria-invalid={error ? true : undefined}
                      />
                      <button type="button" className="btn btn-icon" onClick={() => setShow(!show)} aria-label={show ? 'Hide passcode' : 'Show passcode'} aria-pressed={show}>
                        <Icon name={show ? 'eyeOff' : 'eye'} />
                      </button>
                    </span>
                    <span id="code-hint" className="field-hint">Paste it exactly as you received it.</span>
                  </div>
                  <Button type="submit" large aria-disabled={!ready}>Sign in</Button>
                </div>
              )}
            </form>
          )}
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>{help}</p>
        </div>
      </main>
    </div>
  );
}
