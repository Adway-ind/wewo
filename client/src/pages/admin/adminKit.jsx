import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { api, errorMessage } from '../../services/api';

/*
 * Small building blocks shared by the admin screens (dashboard, enquiries, careers).
 */

/** GET url with params; returns { data, error, load }. load() refetches. */
export function useLoad(url, params) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const key = JSON.stringify(params || {});
  const load = useCallback(() => {
    setError('');
    return api.get(url, { params: JSON.parse(key) }).then(({ data: d }) => setData(d)).catch((e) => setError(errorMessage(e)));
  }, [url, key]);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}

/** Tells the sidebar to refresh its "new" badges (after a status change or delete). */
export const refreshCounts = () => window.dispatchEvent(new Event('wewo:admin-counts'));

const AVATAR_TONES = ['bg-navy text-gold', 'bg-gold text-navy', 'bg-gold-light text-navy', 'bg-navy-700 text-white', 'bg-emerald-100 text-emerald-800', 'bg-sky-100 text-sky-800'];

/** Round initials badge, coloured by name so the same person keeps the same colour. */
export function Avatar({ name = '', className = 'h-11 w-11 text-sm' }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';
  const tone = AVATAR_TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return <span className={`grid shrink-0 place-items-center rounded-full font-extrabold ${tone} ${className}`} aria-hidden="true">{initials}</span>;
}

/** Big number tile. tone: navy (dark hero), gold, or plain. */
export function StatCard({ label, value, hint, icon: Icon, to, tone = 'plain' }) {
  const tones = {
    navy: 'grain grain-dark bg-navy text-white border-navy',
    gold: 'bg-gradient-to-br from-gold-light to-cream border-gold/50 text-navy',
    plain: 'bg-white border-line text-navy',
  };
  const iconTone = { navy: 'bg-gold text-navy', gold: 'bg-navy text-gold', plain: 'bg-cream text-gold-600 ring-1 ring-gold/30' };
  const body = (
    <div className={`group relative h-full overflow-hidden rounded-[1.4rem] border p-5 transition duration-300 ${tones[tone]} ${to ? 'hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-28px_rgba(11,40,71,.6)]' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-11 w-11 place-items-center rounded-2xl ${iconTone[tone]}`}>{Icon && <Icon className="h-5 w-5" />}</span>
        {to && <ArrowUpRight className={`h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${tone === 'navy' ? 'text-white/50' : 'text-muted'}`} />}
      </div>
      <p className="mt-5 text-4xl font-extrabold tracking-tight">{value}</p>
      <p className={`mt-1 text-sm font-semibold ${tone === 'navy' ? 'text-white/75' : 'text-muted'}`}>{label}</p>
      {hint && <p className={`mt-0.5 text-xs ${tone === 'navy' ? 'text-gold' : 'text-gold-600'}`}>{hint}</p>}
    </div>
  );
  return to ? <Link to={to} className="block h-full">{body}</Link> : body;
}

/** Segmented tabs with counts: options [[value, label, count?]] */
export function Tabs({ value, onChange, options, label }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-white p-1 shadow-[0_8px_24px_-20px_rgba(11,40,71,.5)]">
      {options.map(([v, l, n]) => {
        const active = v === value;
        return (
          <button key={l} role="tab" aria-selected={active} onClick={() => onChange(v)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${active ? 'bg-navy text-white shadow-[0_10px_20px_-12px_rgba(11,40,71,.9)]' : 'text-navy hover:bg-off'}`}>
            {l}
            {n != null && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-gold text-navy' : 'bg-off text-muted'}`}>{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

const STATUS_STYLE = {
  new: 'bg-gold-light text-navy ring-gold/50',
  in_progress: 'bg-sky-50 text-sky-800 ring-sky-200',
  closed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};

/** Status shown as a coloured pill that is also the dropdown to change it. */
export function StatusSelect({ value, onChange, labels }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Status"
      className={`cursor-pointer rounded-full border-0 py-1.5 pl-3 pr-8 text-xs font-bold ring-1 focus:outline-none focus:ring-2 focus:ring-gold ${STATUS_STYLE[value] || 'bg-off text-navy ring-line'}`}>
      {Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

export function StatusDot({ status }) {
  const tone = { new: 'bg-gold', in_progress: 'bg-sky-500', closed: 'bg-emerald-500' }[status] || 'bg-line';
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${tone}`} aria-hidden="true" />;
}

/** Card with a title row, used for dashboard panels. */
export function Panel({ title, icon: Icon, action, children, className = '' }) {
  return (
    <section className={`rounded-[1.4rem] border border-line bg-white p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-extrabold text-navy">{Icon && <span className="grid h-8 w-8 place-items-center rounded-xl bg-cream text-gold-600 ring-1 ring-gold/30"><Icon className="h-4 w-4" /></span>}{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Friendly empty state with an icon. */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-[1.4rem] border border-dashed border-line bg-white px-6 py-14 text-center">
      {Icon && <span className="grid h-14 w-14 place-items-center rounded-2xl bg-cream text-gold-600 ring-1 ring-gold/30"><Icon className="h-6 w-6" /></span>}
      <p className="mt-4 text-lg font-bold text-navy">{title}</p>
      {children && <p className="mt-1.5 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
