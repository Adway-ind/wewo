import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { errorMessage } from '../services/api';
import { useAuth } from '../context/AppContext';
import { ErrorNote, Field, Loading, usePageTitle } from '../components/ui';
import { Logo } from '../layouts/PublicLayout';
import { SealBadge, WheatStalk } from '../components/Brand';

const isStaffRole = (u) => ['staff', 'admin'].includes(u?.role);
const safeNext = (next) => (next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin');

/** Staff sign-in for the admin panel. The public website has no customer accounts. */
export function StaffLogin() {
  usePageTitle('Staff sign in');
  const { login, logout, user, ready } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  if (!ready) return <Loading />;
  if (isStaffRole(user)) return <Navigate to={safeNext(params.get('next'))} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const u = await login(f.email, f.password);
      if (!isStaffRole(u)) { await logout(); throw new Error('This sign-in is for WEWO staff only.'); }
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (err) {
      setError(err.response ? errorMessage(err) : err.message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-[0_40px_80px_-50px_rgba(11,40,71,.55)] lg:grid-cols-[1fr_1.1fr]">
        <div className="grain grain-dark relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex">
          <WheatStalk className="pointer-events-none absolute -bottom-8 -right-6 h-80 w-auto text-gold/15" />
          <Logo light className="h-12 self-start" />
          <div className="relative">
            <SealBadge className="h-28 w-28" tone="gold" />
            <p className="font-display mt-8 text-4xl font-semibold leading-[1.05]">WEWO<br /><em className="font-normal text-gold">admin panel</em></p>
            <p className="mt-4 text-sm text-white/70">Products, banners, gallery, shops and enquiries.</p>
          </div>
        </div>
        <div className="p-8 sm:p-12">
          <div className="mb-8 lg:hidden"><Logo className="h-12" /></div>
          <h1 className="font-display text-4xl font-semibold text-navy">Staff sign in</h1>
          <p className="mt-2 text-sm text-muted">For WEWO staff only. Sign in with your work email.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label="Email"><input className="input" type="email" required autoComplete="username" value={f.email} onChange={set('email')} /></Field>
            <Field label="Password"><input className="input" type="password" required autoComplete="current-password" value={f.password} onChange={set('password')} /></Field>
            <ErrorNote>{error}</ErrorNote>
            <button className="btn-navy w-full py-3" disabled={busy}>{busy ? 'Please wait…' : 'Sign in'} {!busy && <ArrowRight className="h-4 w-4" />}</button>
          </form>
          <Link to="/" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy"><ArrowLeft className="h-4 w-4" /> Back to the website</Link>
        </div>
      </div>
    </main>
  );
}
