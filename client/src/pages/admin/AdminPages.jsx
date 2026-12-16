import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Package, GalleryHorizontal, ArrowRight } from 'lucide-react';
import { api, errorMessage } from '../../services/api';
import { useAuth, useToast } from '../../context/AppContext';
import { Badge, Empty, ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { dateTime, ENQUIRY_TYPE_LABEL, ENQUIRY_STATUS_LABEL } from '../../utils/format';
import { AdminTitle } from './AdminLayout';

function useLoad(url, params) {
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

function Stat({ label, value, to, tone, icon: Icon }) {
  const body = (
    <div className={`card h-full p-5 transition ${to ? 'hover:border-gold' : ''} ${tone === 'gold' && value ? 'border-gold bg-gold-light/40' : ''}`}>
      <p className="flex items-center gap-2 text-xs font-semibold text-muted">{Icon && <Icon className="h-4 w-4 text-gold-600" />}{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-navy">{value}</p>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

const TYPES = ['product', 'wholesale', 'distributor', 'career', 'contact'];

export function Dashboard() {
  usePageTitle('Dashboard');
  const { user } = useAuth();
  const { data, error } = useLoad('/admin/dashboard');
  const s = data?.enquiries.byStatus || {};
  const n = data?.enquiries.newByType || {};
  return (
    <>
      <AdminTitle title={`Hello, ${user.name.split(' ')[0]}`}>New enquiries from the website are listed here first.</AdminTitle>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="New enquiries" value={s.new || 0} to="/admin/enquiries" tone="gold" icon={MessageSquare} />
            <Stat label="In progress" value={s.in_progress || 0} to="/admin/enquiries" icon={MessageSquare} />
            <Stat label="Products on the website" value={data.products} to="/admin/products" icon={Package} />
            <Stat label="Live home banners" value={data.liveBanners} to="/admin/banners" icon={GalleryHorizontal} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_2fr]">
            <div className="card p-5">
              <h2 className="font-extrabold text-navy">New, by type</h2>
              <ul className="mt-3 divide-y divide-line text-sm">
                {TYPES.map((t) => (
                  <li key={t} className="flex items-center justify-between py-2.5"><span>{ENQUIRY_TYPE_LABEL[t] || t}</span><span className={`font-extrabold ${n[t] ? 'text-gold-600' : 'text-muted'}`}>{n[t] || 0}</span></li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between"><h2 className="font-extrabold text-navy">Latest enquiries</h2><Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-bold text-gold-600">View all <ArrowRight className="h-3.5 w-3.5" /></Link></div>
              {!data.recent.length ? <p className="mt-3 text-sm text-muted">No enquiries yet.</p> : (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {data.recent.map((e) => (
                    <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0"><p className="truncate font-bold text-navy">{e.name}{e.productName && <span className="font-normal text-muted"> · {e.productName}</span>}</p><p className="text-xs text-muted">{ENQUIRY_TYPE_LABEL[e.type] || e.type} · {dateTime(e.createdAt)}</p></div>
                      <Badge status={e.status}>{ENQUIRY_STATUS_LABEL[e.status] || e.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export function Enquiries() {
  usePageTitle('Enquiries');
  const toast = useToast();
  const [type, setType] = useState('');
  const [status, setStatusFilter] = useState('');
  const { data, error, load } = useLoad('/admin/enquiries', { type: type || undefined, status: status || undefined });
  async function setStatus(id, value) {
    try { await api.patch(`/admin/enquiries/${id}`, { status: value }); load(); } catch (err) { toast(errorMessage(err), 'error'); }
  }
  const pill = (active) => `rounded-full px-3 py-1.5 text-xs font-bold ${active ? 'bg-navy text-white' : 'bg-white text-navy ring-1 ring-line'}`;
  return (
    <>
      <AdminTitle title="Enquiries">Everything sent from the website: product, wholesale, distributor and contact forms.</AdminTitle>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[['', 'All'], ...TYPES.map((t) => [t, ENQUIRY_TYPE_LABEL[t] || t])].map(([v, l]) => (
          <button key={l} onClick={() => setType(v)} className={pill(type === v)}>{l}</button>
        ))}
        <select className="input ml-auto w-auto py-1.5 text-xs" value={status} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="">Any status</option>
          {Object.entries(ENQUIRY_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : !data.enquiries.length ? <Empty title="No enquiries" /> : (
        <div className="space-y-3">
          {data.enquiries.map((e) => (
            <div key={e.id} className={`card p-5 text-sm ${e.status === 'new' ? 'border-l-4 border-l-gold' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-extrabold text-navy">{e.name}{e.businessName && ` · ${e.businessName}`} <span className="ml-1 text-xs font-bold uppercase text-gold-600">{ENQUIRY_TYPE_LABEL[e.type] || e.type}</span></p>
                  <p className="text-xs text-muted">{dateTime(e.createdAt)} · {[e.location].filter(Boolean).join(' · ')}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-xs font-semibold">
                    {e.phone && <a className="text-navy underline-offset-2 hover:underline" href={`tel:${e.phone}`}>{e.phone}</a>}
                    {e.email && <a className="text-navy underline-offset-2 hover:underline" href={`mailto:${e.email}`}>{e.email}</a>}
                  </p>
                </div>
                <select className="input w-auto py-1.5 text-xs" value={e.status} onChange={(ev) => setStatus(e.id, ev.target.value)} aria-label="Status">
                  {Object.entries(ENQUIRY_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              {(e.productName || e.quantity) && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {e.productName && (e.product?.slug
                    ? <Link to={`/products/${e.product.slug}`} target="_blank" className="rounded-full bg-cream px-3 py-1 font-bold text-navy ring-1 ring-gold/40 hover:ring-gold">Product: {e.productName}</Link>
                    : <span className="rounded-full bg-cream px-3 py-1 font-bold text-navy ring-1 ring-gold/40">Product: {e.productName}</span>)}
                  {e.quantity && <span className="rounded-full bg-off px-3 py-1 font-bold text-navy ring-1 ring-line">Quantity: {e.quantity}</span>}
                </div>
              )}
              {e.subject && <p className="mt-3 font-bold text-navy">{e.subject}</p>}
              {e.message && <p className="mt-2 whitespace-pre-line text-ink">{e.message}</p>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function Password() {
  usePageTitle('Change password');
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirm) { setError('The new passwords do not match.'); return; }
    setBusy(true);
    try {
      await api.put('/auth/me/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      toast('Password changed');
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return (
    <>
      <AdminTitle title="Change password">Use at least 10 characters.</AdminTitle>
      <form onSubmit={submit} className="card max-w-md space-y-3 p-5">
        <Field label="Current password"><input className="input" type="password" required autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} /></Field>
        <Field label="New password"><input className="input" type="password" required minLength={10} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} /></Field>
        <Field label="Repeat new password"><input className="input" type="password" required minLength={10} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} /></Field>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-navy" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
      </form>
    </>
  );
}

export function Staff() {
  usePageTitle('Staff');
  const toast = useToast();
  const { user } = useAuth();
  const { data, error, load } = useLoad('/admin/staff');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'staff' });
  const [formError, setFormError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  async function add(e) {
    e.preventDefault();
    setFormError('');
    try { await api.post('/admin/staff', form); setForm({ name: '', email: '', phone: '', password: '', role: 'staff' }); toast('Staff account created'); load(); } catch (err) { setFormError(errorMessage(err)); }
  }
  async function patch(id, body) { try { await api.patch(`/admin/staff/${id}`, body); load(); } catch (err) { toast(errorMessage(err), 'error'); } }
  return (
    <>
      <AdminTitle title="Staff">Staff can manage enquiries, products and home banners. Admins can also manage staff, settings and the audit log.</AdminTitle>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div>
          <ErrorNote>{error}</ErrorNote>
          {!data ? <Loading /> : (
            <div className="card divide-y divide-line">
              {data.staff.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                  <div><p className="font-bold text-navy">{s.name} {!s.isActive && <Badge status="in_progress">Disabled</Badge>}</p><p className="text-xs text-muted">{s.email}</p></div>
                  {s.id === user.id ? <Badge status="closed">You · {s.role}</Badge> : (
                    <div className="flex gap-2">
                      <select className="input w-auto py-1.5 text-xs" value={s.role} onChange={(e) => patch(s.id, { role: e.target.value })}><option value="staff">Staff</option><option value="admin">Admin</option></select>
                      <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => patch(s.id, { isActive: !s.isActive })}>{s.isActive ? 'Disable' : 'Enable'}</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <form onSubmit={add} className="card space-y-3 p-5">
          <h2 className="font-extrabold text-navy">Add staff member</h2>
          <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
          <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
          <Field label="Phone"><input className="input" type="tel" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Temporary password" hint="At least 10 characters. Ask them to change it after first sign-in."><input className="input" type="password" required minLength={10} autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
          <Field label="Role"><select className="input" value={form.role} onChange={set('role')}><option value="staff">Staff</option><option value="admin">Admin</option></select></Field>
          <ErrorNote>{formError}</ErrorNote>
          <button className="btn-navy">Create account</button>
        </form>
      </div>
    </>
  );
}

export function Audit() {
  usePageTitle('Audit log');
  const { data, error } = useLoad('/admin/audit');
  return (
    <>
      <AdminTitle title="Audit log">The latest 200 important admin actions.</AdminTitle>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : !data.logs.length ? <Empty title="No activity yet" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-off text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr></thead>
            <tbody className="divide-y divide-line">
              {data.logs.map((l) => (
                <tr key={l.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{dateTime(l.createdAt)}</td>
                  <td className="px-4 py-3">{l.actor?.name || 'Website visitor'}</td>
                  <td className="px-4 py-3 font-semibold text-navy">{l.action}<p className="text-xs font-normal text-muted">{l.entity} #{l.entityId}</p></td>
                  <td className="max-w-md px-4 py-3"><code className="block truncate text-xs text-muted" title={JSON.stringify(l.details)}>{l.details ? JSON.stringify(l.details) : ''}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
