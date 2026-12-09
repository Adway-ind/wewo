import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { statusTone } from '../utils/format';
import { GrainField } from './Brand';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | WEWO Foods` : 'WEWO Foods | Chapathi, Poori, Porotta & Bhatura from Kattappana';
  }, [title]);
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`h-5 w-5 animate-spin text-navy ${className}`} aria-label="Loading" />;
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm text-muted">
      <Spinner /> {label}
    </div>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{children}</p>;
}

export function Notice({ children, tone = 'gold', className = '' }) {
  const tones = { gold: 'bg-gold-light/60 border-gold/40 text-navy', navy: 'bg-off border-line text-ink', green: 'bg-emerald-50 border-emerald-200 text-emerald-800' };
  return <div className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]} ${className}`}>{children}</div>;
}

export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export function Badge({ status, children }) {
  const tone = statusTone(status);
  const cls = {
    red: 'bg-red-50 text-red-700 ring-red-200',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    gold: 'bg-gold-light text-navy ring-gold/40',
    navy: 'bg-off text-navy ring-line',
  }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${cls}`}>{children}</span>;
}

export function PageHero({ kicker, title, children }) {
  return (
    <section className="grain relative overflow-hidden border-b border-line bg-cream">
      {/* WEWO chevron pattern, faint, fading out behind the title on the left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,.35)_35%,#000_70%)]"
        style={{ backgroundImage: 'url(/brand/pattern-tile.svg)', backgroundSize: '68px 17px' }}
      />
      <GrainField count={6} ears={false} seed={(typeof title === 'string' ? title.length : 5) + 2} className="text-gold-600" />
      <div className="container-x relative py-16 sm:py-24">
        {kicker && <span className="kicker">{kicker}</span>}
        <h1 className="font-display mt-5 max-w-3xl text-5xl font-semibold leading-[1.02] text-navy sm:text-6xl">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{children}</div>}
      </div>
    </section>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <p className="text-lg font-bold text-navy">{title}</p>
      {children && <p className="mt-2 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function QtyInput({ value, onChange, min = 1, max = 100000 }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, Number.isFinite(v) ? v : min)));
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button type="button" className="h-10 w-10 rounded-full text-lg font-bold text-navy hover:bg-off" onClick={() => set(value - 1)} aria-label="Decrease quantity">−</button>
      <input
        type="number" inputMode="numeric" value={value} min={min} max={max}
        onChange={(e) => set(parseInt(e.target.value, 10))}
        className="w-14 border-0 bg-transparent text-center text-sm font-bold text-navy focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        aria-label="Quantity"
      />
      <button type="button" className="h-10 w-10 rounded-full text-lg font-bold text-navy hover:bg-off" onClick={() => set(value + 1)} aria-label="Increase quantity">+</button>
    </div>
  );
}
