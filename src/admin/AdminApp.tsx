import React, { useState } from 'react';
import { LayoutDashboard, LogOut, Package, Shirt, ShieldAlert, Store, Users } from 'lucide-react';
import { SessionProvider, useSession } from '../shared/session';
import { Link, useLocation } from '../shared/router';
import { Button, Card, cx, Field, Input, Spinner, ToastProvider } from '../shared/ui';
import { FitszLogo } from '../components/FitszLogo';
import Overview from './pages/Overview';
import Brands from './pages/Brands';
import Products from './pages/Products';
import Orders from './pages/Orders';
import UsersPage from './pages/Users';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/brands', label: 'Brands', icon: Store },
  { to: '/admin/products', label: 'Products', icon: Shirt },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/users', label: 'Users', icon: Users },
];

const Backdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    className="min-h-screen text-[#F4EBDD]"
    style={{
      background:
        'radial-gradient(900px 500px at 15% -10%, rgba(122,26,51,.45), transparent 60%), radial-gradient(700px 420px at 100% 10%, rgba(212,175,55,.10), transparent 60%), #0A0506',
    }}
  >
    {children}
  </div>
);

/* ---------- Sign-in (owner only) ---------- */
const AdminLogin: React.FC = () => {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const err = await signIn(email, password);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <Backdrop>
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 space-y-6">
          <div className="text-center space-y-2">
            <FitszLogo size="lg" />
            <div className="eyebrow-label">Admin sign-in</div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email" required>
              <Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password" required>
              <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            {error && <div className="text-sm text-[#E7A3A3]" role="alert">{error}</div>}
            <Button type="submit" variant="gold" loading={busy} className="w-full">Sign in</Button>
          </form>
          <a href="/" className="block text-center text-xs text-[#CDBBA8] hover:text-[#E8CB7A]">← Back to FITSz</a>
        </Card>
      </div>
    </Backdrop>
  );
};

const NotAuthorised: React.FC = () => {
  const { email, signOut } = useSession();
  return (
    <Backdrop>
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 mx-auto text-[#E7A3A3]" />
          <h1 className="font-serif text-2xl">This area is private</h1>
          <p className="text-sm text-[#CDBBA8]">
            {email ? <>The account <b className="text-[#F4EBDD]">{email}</b> is not an administrator.</> : 'Your account is not an administrator.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <a href="/" className="btn-glass px-5 text-sm">Back to FITSz</a>
            <Button variant="ghost" onClick={signOut}>Sign out</Button>
          </div>
        </Card>
      </div>
    </Backdrop>
  );
};

const NotConfigured: React.FC = () => (
  <Backdrop>
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-8 space-y-3">
        <h1 className="font-serif text-2xl">Supabase is not connected</h1>
        <p className="text-sm text-[#CDBBA8]">
          Add <code className="text-[#E8CB7A]">VITE_SUPABASE_URL</code> and{' '}
          <code className="text-[#E8CB7A]">VITE_SUPABASE_ANON_KEY</code> to your hosting settings
          (Netlify → Site configuration → Environment variables), then redeploy.
        </p>
      </Card>
    </div>
  </Backdrop>
);

/* ---------- Signed-in shell ---------- */
const Shell: React.FC = () => {
  const { path } = useLocation();
  const { profile, email, signOut } = useSession();

  const active = (n: (typeof NAV)[number]) => (n.exact ? path.replace(/\/$/, '') === n.to : path.startsWith(n.to));
  const page = path.replace(/\/$/, '');

  return (
    <Backdrop>
      <div className="flex min-h-screen">
        {/* Sidebar (desktop) */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-1 border-r border-white/10 bg-black/20 p-5 sticky top-0 h-screen">
          <Link to="/admin" className="mb-6 block">
            <FitszLogo size="md" />
            <div className="eyebrow-label mt-1">Admin</div>
          </Link>
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cx(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                active(n) ? 'bg-[#D4AF37] text-[#0A0506]' : 'text-[#CDBBA8] hover:bg-white/5 hover:text-[#F4EBDD]',
              )}
            >
              <n.icon className="w-4 h-4" />
              {n.label}
            </Link>
          ))}
          <div className="mt-auto space-y-3 pt-6 border-t border-white/10">
            <div className="text-xs text-[#CDBBA8] truncate" title={email || ''}>{profile?.full_name || email}</div>
            <a href="/" className="block text-xs text-[#E8CB7A] hover:underline">View the shop ↗</a>
            <Button size="sm" variant="ghost" onClick={signOut} className="w-full justify-start px-2">
              <LogOut className="w-4 h-4" /> Sign out
            </Button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {/* Top bar (mobile) */}
          <header className="lg:hidden sticky top-0 z-30 border-b border-white/10 bg-[#0A0506]/90 backdrop-blur">
            <div className="flex items-center justify-between px-4 py-3">
              <Link to="/admin"><FitszLogo size="sm" /></Link>
              <div className="flex items-center gap-3">
                <a href="/" className="text-xs text-[#E8CB7A]">Shop ↗</a>
                <button onClick={signOut} aria-label="Sign out" className="p-2 text-[#CDBBA8]"><LogOut className="w-4 h-4" /></button>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cx(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold',
                    active(n) ? 'bg-[#D4AF37] text-[#0A0506]' : 'bg-white/5 text-[#CDBBA8]',
                  )}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </header>

          <main className="p-4 sm:p-8 max-w-[1400px]">
            {page === '/admin' && <Overview />}
            {page === '/admin/brands' && <Brands />}
            {page === '/admin/products' && <Products />}
            {page === '/admin/orders' && <Orders />}
            {page === '/admin/users' && <UsersPage />}
            {!NAV.some((n) => (n.exact ? page === n.to : page.startsWith(n.to))) && (
              <Card className="p-10 text-center">
                <h1 className="font-serif text-2xl mb-2">Page not found</h1>
                <Link to="/admin" className="text-[#E8CB7A] underline">Go to Overview</Link>
              </Card>
            )}
          </main>
        </div>
      </div>
    </Backdrop>
  );
};

const Gate: React.FC = () => {
  const { configured, loading, userId, profile } = useSession();
  if (!configured) return <NotConfigured />;
  if (loading) return <Backdrop><Spinner label="Checking your session…" /></Backdrop>;
  if (!userId) return <AdminLogin />;
  if (!profile) return <Backdrop><Spinner label="Loading your account…" /></Backdrop>;
  if (profile.role !== 'admin') return <NotAuthorised />;
  return <Shell />;
};

const AdminApp: React.FC = () => (
  <ToastProvider>
    <SessionProvider>
      <Gate />
    </SessionProvider>
  </ToastProvider>
);

export default AdminApp;
