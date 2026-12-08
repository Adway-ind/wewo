import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { errorMessage } from '../services/api';
import { useAuth } from '../context/AppContext';
import { ErrorNote, Field, usePageTitle } from '../components/ui';
import { Logo } from '../layouts/PublicLayout';
import { SealBadge, WheatStalk } from '../components/Brand';

function safeNext(next, fallback) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}

function Shell({ title, children, footer }) {
  return (
    <section className="container-x py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-[0_40px_80px_-50px_rgba(11,40,71,.55)] lg:grid-cols-[1fr_1.05fr]">
        <div className="grain grain-dark relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex">
          <WheatStalk className="pointer-events-none absolute -bottom-8 -right-6 h-80 w-auto text-gold/15" strokeWidth={1} />
          <Logo className="h-12 self-start" />
          <div className="relative">
            <SealBadge className="h-28 w-28" tone="gold" />
            <p className="font-display mt-8 text-4xl font-semibold leading-[1.05]">Good food.<br /><em className="font-normal text-gold">Made convenient.</em></p>
            <p className="mt-4 max-w-xs text-sm text-white/70">Staff sign-in for managing products, banners and enquiries.</p>
          </div>
        </div>
        <div className="p-8 sm:p-12">
          <div className="mb-8 lg:hidden"><Logo className="h-12" /></div>
          <h1 className="font-display text-4xl font-semibold text-navy">{title}</h1>
          <div className="mt-8">{children}</div>
          <p className="mt-8 border-t border-line pt-6 text-sm text-muted">{footer}</p>
        </div>
      </div>
    </section>
  );
}

export function Login() {
  usePageTitle('Staff sign in');
  const { login, user } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const next = params.get('next');
  if (user) return <Navigate to={safeNext(next, '/admin')} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate(safeNext(next, '/admin'), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title="Staff sign in" footer={<>Looking for WEWO products? <Link to="/products" className="font-bold text-navy underline">See our range</Link> or <Link to="/contact" className="font-bold text-navy underline">send an enquiry</Link>.</>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><input className="input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-navy w-full py-3" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </Shell>
  );
}
