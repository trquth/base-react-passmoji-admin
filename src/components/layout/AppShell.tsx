import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/ui';
import { ConfirmModal, useBusy, useToast } from '@/components/feedback';
import { useSession } from '@/features/auth/session';

export const NAV = [
  { to: '/users', label: 'Users' },
  { to: '/apps', label: 'Apps' },
  { to: '/security', label: 'Security' },
  { to: '/settings', label: 'Settings' },
] as const;

export function AppShell({ adminName = 'Admin' }: { adminName?: string }) {
  const [confirm, setConfirm] = useState(false);
  const { signOut } = useSession();
  const navigate = useNavigate();
  const say = useToast();
  const busy = useBusy();

  const out = async () => {
    setConfirm(false);
    await busy('Signing out…', signOut);
    navigate('/login', { replace: true });
    say('You’ve signed out.');
  };

  return (
    <div className="shell">
      <aside className="side on-navy">
        <div className="side-brand"><Logo size={32} />Passmoji Admin</div>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} className="nav-link">{n.label}</NavLink>)}
        </nav>
        <div className="side-foot">
          <span>{adminName}</span>
          <button type="button" className="side-out" onClick={() => setConfirm(true)}>Sign out</button>
          <span>Passmoji v{__APP_VERSION__}</span>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
      {confirm ? (
        <ConfirmModal
          title="Sign out of Passmoji Admin?"
          body="You’ll be signed out on this device only. Users, their tokens and connected apps keep working as normal."
          cancelLabel="Stay signed in"
          actionLabel="Sign out"
          danger={false}
          onCancel={() => setConfirm(false)}
          onConfirm={out}
        />
      ) : null}
    </div>
  );
}
