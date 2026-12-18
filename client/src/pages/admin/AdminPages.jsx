import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Package, GalleryHorizontal, ArrowRight, Briefcase, Inbox, Phone, Mail, MapPin, Store, Truck, Plus, Images, FileDown, Sparkles, KeyRound, UserCog, ScrollText } from 'lucide-react';
import { api, errorMessage, apiUrl } from '../../services/api';
import { useAuth, useToast } from '../../context/AppContext';
import { Badge, Empty, ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { dateTime, timeAgo, ENQUIRY_TYPE_LABEL, ENQUIRY_STATUS_LABEL } from '../../utils/format';
import { AdminTitle } from './AdminLayout';
import { Avatar, EmptyState, Panel, StatCard, StatusDot, StatusSelect, Tabs, refreshCounts, useLoad } from './adminKit';

// Job applications ("career") have their own page, Admin › Careers.
const TYPES = ['product', 'wholesale', 'distributor', 'contact'];
const TYPE_ICON = { product: Package, wholesale: Store, distributor: Truck, contact: MessageSquare, career: Briefcase };
const TYPE_TONE = { product: 'bg-sky-50 text-sky-800 ring-sky-200', wholesale: 'bg-gold-light text-navy ring-gold/50', distributor: 'bg-violet-50 text-violet-800 ring-violet-200', contact: 'bg-off text-navy ring-line', career: 'bg-emerald-50 text-emerald-800 ring-emerald-200' };

function TypeChip({ type }) {
  const Icon = TYPE_ICON[type] || MessageSquare;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${TYPE_TONE[type] || TYPE_TONE.contact}`}><Icon className="h-3 w-3" />{ENQUIRY_TYPE_LABEL[type] || type}</span>;
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function Dashboard() {
  usePageTitle('Dashboard');
  const { user } = useAuth();
  const { data, error } = useLoad('/admin/dashboard');
  const s = data?.enquiries.byStatus || {};
  const n = data?.enquiries.newByType || {};
  const cs = data?.careers.byStatus || {};
  const waiting = (s.new || 0) + (cs.new || 0);
  const maxType = Math.max(1, ...TYPES.map((t) => n[t] || 0));
  return (
    <>
      <section className="grain grain-dark relative mb-8 overflow-hidden rounded-[1.75rem] bg-navy p-7 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
        <img src="/brand/wewo-mark.webp" alt="" className="pointer-events-none absolute -bottom-10 right-6 hidden h-48 w-48 opacity-10 sm:block" />
        <p className="relative text-[11px] font-bold uppercase tracking-[0.22em] text-gold">{greeting()}</p>
        <h1 className="relative mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Hello, {user.name.split(' ')[0]} <span aria-hidden="true">👋</span></h1>
        <p className="relative mt-2 max-w-xl text-white/70">
          {!data ? 'Loading today’s summary…' : waiting ? <>You have <b className="text-gold">{waiting} new</b> {waiting === 1 ? 'message' : 'messages'} from the website waiting for a reply.</> : 'Nothing new waiting. You’re all caught up.'}
        </p>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link to="/admin/enquiries" className="btn-gold px-5 py-2.5">Open enquiries <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/admin/careers" className="btn border border-white/20 px-5 py-2.5 text-white hover:border-gold hover:text-gold"><Briefcase className="h-4 w-4" /> Careers</Link>
        </div>
      </section>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard tone="gold" icon={Inbox} label="New enquiries" value={s.new || 0} hint={s.in_progress ? `${s.in_progress} in progress` : undefined} to="/admin/enquiries" />
            <StatCard icon={Briefcase} label="New job applications" value={cs.new || 0} hint={`${data.careers.openings} open role${data.careers.openings === 1 ? '' : 's'} listed`} to="/admin/careers" />
            <StatCard icon={Package} label="Products on the website" value={data.products} to="/admin/products" />
            <StatCard icon={GalleryHorizontal} label="Live home banners" value={data.liveBanners} to="/admin/banners" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <Panel title="Latest enquiries" icon={MessageSquare} action={<Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 hover:text-navy">View all <ArrowRight className="h-3.5 w-3.5" /></Link>}>
              {!data.recent.length ? <p className="py-6 text-center text-sm text-muted">No enquiries yet.</p> : (
                <ul className="-mx-2 space-y-1">
                  {data.recent.map((e) => (
                    <li key={e.id}>
                      <Link to="/admin/enquiries" className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-off">
                        <Avatar name={e.name} className="h-10 w-10 text-xs" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-navy">{e.name}{e.productName && <span className="font-normal text-muted"> · {e.productName}</span>}</p>
                          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted"><TypeChip type={e.type} /> {timeAgo(e.createdAt)}</p>
                        </div>
                        <span className="hidden items-center gap-1.5 text-xs font-semibold text-muted sm:flex"><StatusDot status={e.status} />{ENQUIRY_STATUS_LABEL[e.status]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel title="New, by type" icon={Sparkles}>
                <ul className="space-y-3">
                  {TYPES.map((t) => {
                    const Icon = TYPE_ICON[t];
                    return (
                      <li key={t}>
                        <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 font-semibold text-ink"><Icon className="h-4 w-4 text-gold-600" />{ENQUIRY_TYPE_LABEL[t]}</span><span className={`font-extrabold ${n[t] ? 'text-navy' : 'text-muted'}`}>{n[t] || 0}</span></div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-off"><div className="h-full rounded-full bg-gradient-to-r from-gold to-gold-600 transition-all duration-700" style={{ width: `${((n[t] || 0) / maxType) * 100}%` }} /></div>
                      </li>
                    );
                  })}
                </ul>
              </Panel>

              <Panel title="Latest applications" icon={Briefcase} action={<Link to="/admin/careers" className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 hover:text-navy">Careers <ArrowRight className="h-3.5 w-3.5" /></Link>}>
                {!data.careers.recent.length ? <p className="py-4 text-center text-sm text-muted">No applications yet.</p> : (
                  <ul className="-mx-2 space-y-1">
                    {data.careers.recent.map((a) => (
                      <li key={a.id}>
                        <Link to="/admin/careers" className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-off">
                          <Avatar name={a.name} className="h-9 w-9 text-xs" />
                          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-navy">{a.name}</p><p className="truncate text-xs text-muted">{a.subject || 'General application'} · {timeAgo(a.createdAt)}</p></div>
                          {a.cvFile && <FileDown className="h-4 w-4 shrink-0 text-gold-600" aria-label="Has a CV" />}
                          <StatusDot status={a.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[[Plus, 'Add a product', '/admin/products'], [Images, 'Upload gallery photos', '/admin/gallery'], [Store, 'Add a shop', '/admin/shops'], [Briefcase, 'Post a job opening', '/admin/careers']].map(([Icon, l, to]) => (
              <Link key={l} to={to} className="group flex items-center gap-3 rounded-2xl border border-dashed border-gold/50 bg-white/60 px-4 py-3.5 text-sm font-bold text-navy transition hover:border-gold hover:bg-white">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream text-gold-600 transition group-hover:bg-gold group-hover:text-navy"><Icon className="h-4 w-4" /></span>{l}
                <ArrowRight className="ml-auto h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-navy" />
              </Link>
            ))}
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
    try { await api.patch(`/admin/enquiries/${id}`, { status: value }); load(); refreshCounts(); } catch (err) { toast(errorMessage(err), 'error'); }
  }
  return (
    <>
      <AdminTitle kicker="Inbox" icon={MessageSquare} title="Enquiries">Product, wholesale, distributor and contact forms from the website. Job applications are under Careers.</AdminTitle>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs label="Filter by type" value={type} onChange={setType} options={[['', 'All'], ...TYPES.map((t) => [t, ENQUIRY_TYPE_LABEL[t]])]} />
        <Tabs label="Filter by status" value={status} onChange={setStatusFilter} options={[['', 'Any status'], ...Object.entries(ENQUIRY_STATUS_LABEL)]} />
      </div>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : !data.enquiries.length ? <EmptyState icon={Inbox} title="No enquiries here">{type || status ? 'Nothing matches these filters.' : 'Messages from the website forms will show up here.'}</EmptyState> : (
        <div className="space-y-3">
          {data.enquiries.map((e) => (
            <article key={e.id} className={`relative overflow-hidden rounded-[1.4rem] border bg-white p-5 transition hover:shadow-[0_22px_45px_-32px_rgba(11,40,71,.6)] ${e.status === 'new' ? 'border-gold/60' : 'border-line'}`}>
              {e.status === 'new' && <span className="absolute inset-y-0 left-0 w-1 bg-gold" aria-hidden="true" />}
              <div className="flex flex-wrap items-start gap-4">
                <Avatar name={e.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-navy">{e.name}{e.businessName && <span className="font-semibold text-muted"> · {e.businessName}</span>}</h3>
                    <TypeChip type={e.type} />
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                    <span title={dateTime(e.createdAt)}>{timeAgo(e.createdAt)}</span>
                    {e.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{e.location}</span>}
                  </p>
                </div>
                <StatusSelect value={e.status} labels={ENQUIRY_STATUS_LABEL} onChange={(v) => setStatus(e.id, v)} />
              </div>
              {(e.productName || e.quantity || e.cvFile) && (
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  {e.productName && (e.product?.slug
                    ? <Link to={`/products/${e.product.slug}`} target="_blank" className="rounded-full bg-cream px-3 py-1 font-bold text-navy ring-1 ring-gold/40 hover:ring-gold">Product: {e.productName}</Link>
                    : <span className="rounded-full bg-cream px-3 py-1 font-bold text-navy ring-1 ring-gold/40">Product: {e.productName}</span>)}
                  {e.quantity && <span className="rounded-full bg-off px-3 py-1 font-bold text-navy ring-1 ring-line">Quantity: {e.quantity}</span>}
                  {e.cvFile && <a href={apiUrl(`/api/admin/enquiries/${e.id}/cv`)} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 font-bold text-white hover:bg-gold hover:text-navy"><FileDown className="h-3.5 w-3.5" /> Download CV</a>}
                </div>
              )}
              {(e.subject || e.message) && (
                <div className="mt-4 rounded-2xl bg-off/70 p-4 text-sm">
                  {e.subject && <p className="font-bold text-navy">{e.subject}</p>}
                  {e.message && <p className={`whitespace-pre-line leading-relaxed text-ink ${e.subject ? 'mt-1' : ''}`}>{e.message}</p>}
                </div>
              )}
              {(e.phone || e.email) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {e.phone && <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-xs font-bold text-white transition hover:bg-navy-700"><Phone className="h-3.5 w-3.5" /> {e.phone}</a>}
                  {e.email && <a href={`mailto:${e.email}`} className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-navy ring-1 ring-line transition hover:ring-navy"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{e.email}</span></a>}
                </div>
              )}
            </article>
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
      <AdminTitle kicker="Your account" icon={KeyRound} title="Change password">Use at least 10 characters.</AdminTitle>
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
      <AdminTitle kicker="Team & account" icon={UserCog} title="Staff">Staff can manage enquiries, products and home banners. Admins can also manage staff, settings and the audit log.</AdminTitle>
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
      <AdminTitle kicker="Team & account" icon={ScrollText} title="Audit log">The latest 200 important admin actions.</AdminTitle>
      <ErrorNote>{error}</ErrorNote>
      {!data ? <Loading /> : !data.logs.length ? <Empty title="No activity yet" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-off text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr></thead>
            <tbody className="divide-y divide-line">
              {data.logs.map((l) => (
                <tr key={l.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{dateTime(l.createdAt)}</td>
                  <td className="px-4 py-3">{l.actor?.name || (l.action.startsWith('auth.') ? 'Sign-in attempt' : 'Website visitor')}</td>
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
