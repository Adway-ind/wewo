import { useEffect, useState } from 'react';
import { Briefcase, FileDown, Phone, Mail, MapPin, Search, Trash2, Plus, Pencil, Eye, EyeOff, Users, Inbox, Clock, CheckCircle2, ExternalLink, MessageCircle } from 'lucide-react';
import { api, errorMessage, apiUrl } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { dateTime, timeAgo, ENQUIRY_STATUS_LABEL } from '../../utils/format';
import { AdminTitle } from './AdminLayout';
import { Avatar, EmptyState, StatCard, StatusSelect, Tabs, refreshCounts, useLoad } from './adminKit';

/*
 * Admin › Careers: job applications from the website's Careers page, and the openings listed there.
 */

const APP_STATUS = { new: 'New', in_progress: 'Shortlisted', closed: 'Done' };
const digits = (p) => String(p || '').replace(/\D/g, '').slice(-10);

export default function AdminCareers() {
  usePageTitle('Careers');
  const [tab, setTab] = useState('applications');
  const apps = useLoad('/admin/careers/applications');
  const roles = useLoad('/admin/careers/openings');
  const c = apps.data?.counts || {};
  const total = (c.new || 0) + (c.in_progress || 0) + (c.closed || 0);
  const liveRoles = roles.data?.openings.filter((o) => o.isActive).length;
  return (
    <>
      <AdminTitle kicker="People" icon={Briefcase} title="Careers"
        actions={<a href="/careers" target="_blank" rel="noreferrer" className="btn-outline px-4 py-2 text-xs"><ExternalLink className="h-3.5 w-3.5" /> Careers page</a>}>
        Job applications from the website, and the openings shown on the Careers page.
      </AdminTitle>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="navy" icon={Inbox} label="New applications" value={c.new ?? '–'} hint={c.new ? 'Waiting for a reply' : 'All caught up'} />
        <StatCard tone="gold" icon={Clock} label="Shortlisted" value={c.in_progress ?? '–'} />
        <StatCard icon={Users} label="All applications" value={apps.data ? total : '–'} hint={c.closed ? `${c.closed} done` : undefined} />
        <StatCard icon={Briefcase} label="Open roles on the website" value={liveRoles ?? '–'} hint={liveRoles === 0 ? 'Page says “no openings”' : undefined} />
      </div>

      <div className="mt-8">
        <Tabs label="Careers sections" value={tab} onChange={setTab} options={[['applications', 'Applications', total || undefined], ['roles', 'Open roles', roles.data?.openings.length]]} />
      </div>
      <div className="mt-6">
        {tab === 'applications'
          ? <Applications loader={apps} onChanged={() => { apps.load(); roles.load(); }} />
          : <Openings loader={roles} />}
      </div>
    </>
  );
}

/* ---------- Applications ---------- */

function Applications({ loader, onChanged }) {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => { const t = setTimeout(() => setQuery(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const filtered = useLoad('/admin/careers/applications', { status: status || undefined, q: query || undefined });
  const list = filtered.data?.applications;
  const c = loader.data?.counts || {};

  async function change(id, value) {
    try { await api.patch(`/admin/enquiries/${id}`, { status: value }); filtered.load(); onChanged(); refreshCounts(); } catch (err) { toast(errorMessage(err), 'error'); }
  }
  async function remove(a) {
    if (!window.confirm(`Delete ${a.name}'s application${a.cvFile ? ' and CV' : ''}? This cannot be undone.`)) return;
    try { await api.delete(`/admin/careers/applications/${a.id}`); toast('Application deleted'); filtered.load(); onChanged(); refreshCounts(); } catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs label="Filter by status" value={status} onChange={setStatus}
          options={[['', 'All'], ['new', 'New', c.new || 0], ['in_progress', 'Shortlisted', c.in_progress || 0], ['closed', 'Done', c.closed || 0]]} />
        <label className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input rounded-2xl pl-10" placeholder="Search name, phone, town, role…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" />
        </label>
      </div>
      <div className="mt-5"><ErrorNote>{filtered.error}</ErrorNote></div>
      {!list ? <Loading /> : !list.length ? (
        <EmptyState icon={Inbox} title={query || status ? 'No applications match' : 'No applications yet'}>
          {query || status ? 'Try another search or status.' : 'When someone applies on the Careers page, it shows up here.'}
        </EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((a) => (
            <article key={a.id} className={`relative flex flex-col overflow-hidden rounded-[1.4rem] border bg-white p-5 transition hover:shadow-[0_22px_45px_-32px_rgba(11,40,71,.6)] ${a.status === 'new' ? 'border-gold/60' : 'border-line'}`}>
              {a.status === 'new' && <span className="absolute inset-y-0 left-0 w-1 bg-gold" aria-hidden="true" />}
              <div className="flex items-start gap-4">
                <Avatar name={a.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="truncate text-base font-extrabold text-navy">{a.name}</h3>
                    {a.status === 'new' && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-navy">New</span>}
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span title={dateTime(a.createdAt)}>{timeAgo(a.createdAt)}</span>
                    {a.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{a.location}</span>}
                  </p>
                </div>
                <StatusSelect value={a.status} labels={APP_STATUS} onChange={(v) => change(a.id, v)} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-navy ring-1 ring-gold/40"><Briefcase className="h-3.5 w-3.5 text-gold-600" />{a.subject || 'General application'}</span>
                {a.cvFile
                  ? <a href={apiUrl(`/api/admin/enquiries/${a.id}/cv`)} className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-xs font-bold text-white transition hover:bg-gold hover:text-navy"><FileDown className="h-3.5 w-3.5 shrink-0" /> CV<span className="truncate font-normal opacity-75">· {a.cvName}</span></a>
                  : <span className="rounded-full bg-off px-3 py-1 text-xs font-semibold text-muted">No CV</span>}
              </div>

              {a.message && <p className="mt-4 line-clamp-4 flex-1 whitespace-pre-line rounded-2xl bg-off/70 p-4 text-sm leading-relaxed text-ink" title={a.message}>{a.message}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {a.phone && <a href={`tel:+91${digits(a.phone)}`} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-xs font-bold text-white transition hover:bg-navy-700"><Phone className="h-3.5 w-3.5" /> {a.phone}</a>}
                {a.phone && <a href={`https://wa.me/91${digits(a.phone)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-100"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>}
                {a.email && <a href={`mailto:${a.email}`} className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-navy ring-1 ring-line transition hover:ring-navy"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{a.email}</span></a>}
                <button onClick={() => remove(a)} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${a.name}'s application`} title="Delete application"><Trash2 className="h-4 w-4" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- Open roles ---------- */

const BLANK = { title: '', employmentType: 'Full-time', location: 'Kattappana', description: '', isActive: true };
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Temporary'];

function Openings({ loader }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null, 'new' or an opening id
  const list = loader.data?.openings;

  async function toggle(o) {
    try { await api.put(`/admin/careers/openings/${o.id}`, { isActive: !o.isActive }); toast(o.isActive ? 'Hidden from the website' : 'Shown on the website'); loader.load(); } catch (err) { toast(errorMessage(err), 'error'); }
  }
  async function remove(o) {
    if (!window.confirm(`Delete the opening "${o.title}"? Applications already sent are kept.`)) return;
    try { await api.delete(`/admin/careers/openings/${o.id}`); toast('Opening deleted'); loader.load(); } catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div>
        <ErrorNote>{loader.error}</ErrorNote>
        {!list ? <Loading /> : !list.length ? (
          <EmptyState icon={Briefcase} title="No openings yet" action={<button className="btn-navy" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add an opening</button>}>
            The Careers page says there are no openings right now and still takes applications. Add a role to list it there.
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {list.map((o) => (
              <li key={o.id} className={`rounded-[1.4rem] border bg-white p-5 transition ${editing === o.id ? 'border-gold ring-2 ring-gold/30' : 'border-line'} ${o.isActive ? '' : 'opacity-70'}`}>
                <div className="flex flex-wrap items-start gap-4">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${o.isActive ? 'bg-navy text-gold' : 'bg-off text-muted'}`}><Briefcase className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-navy">{o.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${o.isActive ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-off text-muted ring-1 ring-line'}`}>{o.isActive ? 'Live' : 'Hidden'}</span>
                    </div>
                    <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                      {o.employmentType && <span>{o.employmentType}</span>}
                      {o.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{o.location}</span>}
                      <span className="font-semibold text-gold-600">{o.applications} application{o.applications === 1 ? '' : 's'}</span>
                    </p>
                    {o.description && <p className="mt-2 line-clamp-2 text-sm text-ink">{o.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => toggle(o)} className="grid h-9 w-9 place-items-center rounded-full text-navy transition hover:bg-off" title={o.isActive ? 'Hide from the website' : 'Show on the website'} aria-label={o.isActive ? `Hide ${o.title}` : `Show ${o.title}`}>{o.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                    <button onClick={() => setEditing(o.id)} className="grid h-9 w-9 place-items-center rounded-full text-navy transition hover:bg-off" title="Edit" aria-label={`Edit ${o.title}`}><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(o)} className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600" title="Delete" aria-label={`Delete ${o.title}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <OpeningForm
        key={editing ?? 'new'}
        opening={typeof editing === 'number' ? list?.find((o) => o.id === editing) : null}
        onCancel={() => setEditing(null)}
        onSaved={() => { setEditing(null); loader.load(); }}
      />
    </div>
  );
}

function OpeningForm({ opening, onSaved, onCancel }) {
  const toast = useToast();
  const [form, setForm] = useState(() => (opening ? { ...BLANK, ...opening, description: opening.description || '' } : BLANK));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = { title: form.title, employmentType: form.employmentType, location: form.location, description: form.description, isActive: form.isActive };
    try {
      if (opening) await api.put(`/admin/careers/openings/${opening.id}`, body);
      else await api.post('/admin/careers/openings', body);
      toast(opening ? 'Opening updated' : 'Opening added');
      if (!opening) setForm(BLANK);
      onSaved();
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="h-fit space-y-4 rounded-[1.4rem] border border-line bg-white p-6 xl:sticky xl:top-24">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold text-navy">{opening ? <Pencil className="h-4 w-4" /> : <Plus className="h-5 w-5" />}</span>
        <div>
          <h2 className="font-extrabold text-navy">{opening ? 'Edit opening' : 'Add an opening'}</h2>
          <p className="text-xs text-muted">{opening ? opening.title : 'It appears on the Careers page right away.'}</p>
        </div>
      </div>
      <Field label="Job title *"><input className="input" required maxLength={120} placeholder="e.g. Delivery driver" value={form.title} onChange={set('title')} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Job type"><select className="input" value={form.employmentType} onChange={set('employmentType')}>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Location"><input className="input" maxLength={120} value={form.location} onChange={set('location')} /></Field>
      </div>
      <Field label="About the role" hint="What the work is, timings, and who you're looking for.">
        <textarea className="input min-h-32" maxLength={3000} value={form.description} onChange={set('description')} />
      </Field>
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-off px-4 py-3">
        <span><span className="block text-sm font-bold text-navy">Show on the website</span><span className="block text-xs text-muted">Turn off to keep it as a draft.</span></span>
        <input type="checkbox" className="peer sr-only" checked={form.isActive} onChange={set('isActive')} />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-line transition peer-checked:bg-gold after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-gold" aria-hidden="true" />
      </label>
      <ErrorNote>{error}</ErrorNote>
      <div className="flex gap-2">
        <button className="btn-navy flex-1" disabled={busy}>{busy ? 'Saving…' : opening ? 'Save changes' : <><Plus className="h-4 w-4" /> Add opening</>}</button>
        {opening && <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
      {!opening && <p className="flex items-center gap-1.5 text-xs text-muted"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Applicants can pick this role on the form.</p>}
    </form>
  );
}
