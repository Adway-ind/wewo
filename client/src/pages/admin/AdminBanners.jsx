import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Upload, ArrowUp, ArrowDown, Eye, EyeOff, ImageOff, GalleryHorizontal } from 'lucide-react';
import { api, errorMessage } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { ErrorNote, Field, Loading, Empty } from '../../components/ui';
import { BannerSlide } from '../../components/BannerSlider';
import { AdminTitle } from './AdminLayout';

const BLANK = {
  eyebrow: '', title: '', highlight: '', subtitle: '', imageUrl: '', imageAlt: '',
  ctaLabel: '', ctaLink: '', cta2Label: '', cta2Link: '', theme: 'cream', isActive: true, sortOrder: 0, startsAt: '', endsAt: '',
};

const THEME_OPTIONS = [
  { value: 'cream', label: 'Cream', swatch: 'bg-cream border-line' },
  { value: 'navy', label: 'Navy', swatch: 'bg-navy border-navy' },
  { value: 'gold', label: 'Gold', swatch: 'bg-gold border-gold' },
];

// <input type="datetime-local"> works in local time without a zone.
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);

function scheduleLabel(b) {
  const now = Date.now();
  if (!b.isActive) return ['Hidden', 'bg-off text-muted ring-line'];
  if (b.startsAt && new Date(b.startsAt) > now) return [`Starts ${new Date(b.startsAt).toLocaleDateString()}`, 'bg-gold-light text-navy ring-gold/40'];
  if (b.endsAt && new Date(b.endsAt) <= now) return ['Ended', 'bg-red-50 text-red-700 ring-red-200'];
  return ['Live', 'bg-emerald-50 text-emerald-700 ring-emerald-200'];
}

/* Renders a slide at desktop width and scales it down to fit the box. */
function ScaledPreview({ banner, width = 1280 }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [box, setBox] = useState({ scale: 0.5, height: 300 });
  useLayoutEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return;
      const scale = outer.current.clientWidth / width;
      setBox({ scale, height: inner.current.offsetHeight * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(outer.current);
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={outer} className="relative overflow-hidden rounded-xl border border-line" style={{ height: box.height }}>
      <div ref={inner} className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width, transform: `scale(${box.scale})` }} aria-hidden="true">
        <BannerSlide banner={{ ...banner, title: banner.title || 'Your title' }} preview />
      </div>
    </div>
  );
}

export function BannersAdmin() {
  const toast = useToast();
  const [banners, setBanners] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/banners').then(({ data }) => setBanners(data.banners)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const save = async (b, patch, msg) => {
    try {
      await api.put(`/admin/banners/${b.id}`, { ...b, ...patch });
      if (msg) toast(msg);
      load();
    } catch (e) { toast(errorMessage(e), 'error'); }
  };

  // Swap order with the neighbour, then renumber so every slide has its own position.
  const move = async (i, dir) => {
    const list = [...banners];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    try {
      await Promise.all(list.map((b, n) => (b.sortOrder !== n ? api.put(`/admin/banners/${b.id}`, { ...b, sortOrder: n }) : null)));
      load();
    } catch (e) { toast(errorMessage(e), 'error'); }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete the banner "${b.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/admin/banners/${b.id}`); toast('Banner deleted'); load(); } catch (e) { toast(errorMessage(e), 'error'); }
  };

  return (
    <>
      <AdminTitle kicker="Website" icon={GalleryHorizontal} title="Home banners" actions={<Link to="/admin/banners/new" className="btn-navy"><Plus className="h-4 w-4" /> New banner</Link>}>
        Slides at the top of the home page. Live slides play in this order. With no live slides, the home page shows its standard welcome section.
      </AdminTitle>
      <ErrorNote>{error}</ErrorNote>
      {banners == null ? <Loading /> : !banners.length ? (
        <Empty title="No banners yet" action={<Link to="/admin/banners/new" className="btn-navy"><Plus className="h-4 w-4" /> Create the first banner</Link>}>
          Add a slide to announce a product, an offer or wholesale supply.
        </Empty>
      ) : (
        <div className="space-y-4">
          {banners.map((b, i) => {
            const [label, cls] = scheduleLabel(b);
            return (
              <div key={b.id} className="card grid gap-5 p-4 md:grid-cols-[320px_1fr]">
                <ScaledPreview banner={b} />
                <div className="flex min-w-0 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-muted">#{i + 1}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${cls}`}>{label}</span>
                    <span className="rounded-full bg-off px-2.5 py-1 text-xs font-semibold capitalize text-slate-navy ring-1 ring-line">{b.theme}</span>
                  </div>
                  <h2 className="mt-2 truncate text-lg font-extrabold text-navy">{b.title}{b.highlight && <span className="font-normal italic text-gold-600"> {b.highlight}</span>}</h2>
                  {b.subtitle && <p className="mt-1 line-clamp-2 text-sm text-muted">{b.subtitle}</p>}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link to={`/admin/banners/${b.id}`} className="btn-navy px-4 py-2"><Pencil className="h-4 w-4" /> Edit</Link>
                    <button className="btn-outline px-4 py-2" onClick={() => save(b, { isActive: !b.isActive }, b.isActive ? 'Banner hidden' : 'Banner shown')}>
                      {b.isActive ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Show</>}
                    </button>
                    <button className="btn-outline px-3 py-2" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button className="btn-outline px-3 py-2" onClick={() => move(i, 1)} disabled={i === banners.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                    <button className="btn-ghost px-3 py-2 text-red-600 hover:bg-red-50" onClick={() => remove(b)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export function BannerEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(isNew ? BLANK : null);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) {
      api.get('/admin/banners').then(({ data }) => setForm((f) => ({ ...f, sortOrder: data.banners.length }))).catch(() => {});
      return;
    }
    api.get('/admin/banners').then(({ data }) => {
      const b = data.banners.find((x) => String(x.id) === id);
      if (!b) { setError('Banner not found'); return; }
      const clean = Object.fromEntries(Object.keys(BLANK).map((k) => [k, b[k] ?? BLANK[k]]));
      setForm({ ...clean, startsAt: toLocalInput(b.startsAt), endsAt: toLocalInput(b.endsAt) });
    }).catch((e) => setError(errorMessage(e)));
  }, [id, isNew]);

  useEffect(() => {
    if (!file) { setFilePreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (error && !form) return <ErrorNote>{error}</ErrorNote>;
  if (!form) return <Loading />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const previewBanner = { ...form, imageUrl: filePreview || form.imageUrl };

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = { ...form, startsAt: fromLocalInput(form.startsAt), endsAt: fromLocalInput(form.endsAt), sortOrder: Number(form.sortOrder) || 0 };
      const { data } = isNew ? await api.post('/admin/banners', body) : await api.put(`/admin/banners/${id}`, body);
      if (file) {
        const fd = new FormData();
        fd.append('image', file);
        await api.post(`/admin/banners/${data.banner.id}/image`, fd);
      }
      toast(isNew ? 'Banner created' : 'Banner saved');
      navigate('/admin/banners');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminTitle title={isNew ? 'New banner' : 'Edit banner'}>
        <Link to="/admin/banners" className="underline">Back to all banners</Link>
      </AdminTitle>
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <form onSubmit={submit} className="card space-y-5 p-5 sm:p-6">
          <fieldset className="space-y-4">
            <legend className="text-sm font-extrabold uppercase tracking-wider text-gold-600">Words</legend>
            <Field label="Small heading" hint="Short line above the title, e.g. “New on the menu”."><input className="input" value={form.eyebrow} onChange={set('eyebrow')} maxLength={80} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title *"><input className="input" value={form.title} onChange={set('title')} maxLength={120} required /></Field>
              <Field label="Highlighted line" hint="Shown under the title in gold italic."><input className="input" value={form.highlight} onChange={set('highlight')} maxLength={80} /></Field>
            </div>
            <Field label="Text"><textarea className="input min-h-24" value={form.subtitle} onChange={set('subtitle')} maxLength={300} /></Field>
          </fieldset>

          <fieldset className="space-y-4 border-t border-line pt-5">
            <legend className="text-sm font-extrabold uppercase tracking-wider text-gold-600">Buttons</legend>
            <p className="-mt-1 text-xs text-muted">Links can be a page on this site (like /products or /contact?topic=wholesale), a full https:// link, tel: or mailto:.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Main button text"><input className="input" value={form.ctaLabel} onChange={set('ctaLabel')} maxLength={40} /></Field>
              <Field label="Main button link"><input className="input" value={form.ctaLink} onChange={set('ctaLink')} placeholder="/products" maxLength={300} /></Field>
              <Field label="Second button text"><input className="input" value={form.cta2Label} onChange={set('cta2Label')} maxLength={40} /></Field>
              <Field label="Second button link"><input className="input" value={form.cta2Link} onChange={set('cta2Link')} placeholder="/contact?topic=wholesale" maxLength={300} /></Field>
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-line pt-5">
            <legend className="text-sm font-extrabold uppercase tracking-wider text-gold-600">Look</legend>
            <div>
              <span className="label">Colour</span>
              <div className="flex flex-wrap gap-2">
                {THEME_OPTIONS.map((o) => (
                  <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${form.theme === o.value ? 'border-navy text-navy' : 'border-line text-slate-navy'}`}>
                    <input type="radio" name="theme" value={o.value} checked={form.theme === o.value} onChange={set('theme')} className="sr-only" />
                    <span className={`h-4 w-4 rounded-full border ${o.swatch}`} /> {o.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <span className="label">Picture</span>
              <div className="flex flex-wrap items-center gap-2">
                <label className="btn-outline cursor-pointer"><Upload className="h-4 w-4" /> {file ? 'Change photo' : 'Upload photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </label>
                {(file || form.imageUrl) && (
                  <button type="button" className="btn-ghost text-red-600" onClick={() => { setFile(null); setForm((f) => ({ ...f, imageUrl: '' })); }}><ImageOff className="h-4 w-4" /> Remove picture</button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted">{file ? `${file.name}: uploads when you save.` : 'JPG, PNG or WebP up to 5 MB, portrait works best. With no picture, the slide shows the four breads around the WEWO seal.'}</p>
              {!file && (
                <input className="input mt-2" value={form.imageUrl?.startsWith('/uploads/') ? '' : form.imageUrl} disabled={form.imageUrl?.startsWith('/uploads/')}
                  onChange={set('imageUrl')} placeholder={form.imageUrl?.startsWith('/uploads/') ? 'Using an uploaded photo' : 'or paste an https:// image link'} maxLength={500} />
              )}
            </div>
            {(file || form.imageUrl) && <Field label="Picture description" hint="For screen readers, e.g. “Fresh pooris on a plate”."><input className="input" value={form.imageAlt} onChange={set('imageAlt')} maxLength={160} /></Field>}
          </fieldset>

          <fieldset className="space-y-4 border-t border-line pt-5">
            <legend className="text-sm font-extrabold uppercase tracking-wider text-gold-600">When to show</legend>
            <label className="flex items-center gap-3 text-sm font-semibold text-navy">
              <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="h-4 w-4 accent-navy" /> Show this banner on the website
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Start (optional)"><input type="datetime-local" className="input" value={form.startsAt} onChange={set('startsAt')} /></Field>
              <Field label="End (optional)" hint="Good for offers that run for a few days."><input type="datetime-local" className="input" value={form.endsAt} onChange={set('endsAt')} /></Field>
            </div>
          </fieldset>

          <ErrorNote>{error}</ErrorNote>
          <div className="flex gap-3 border-t border-line pt-5">
            <button className="btn-navy" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Create banner' : 'Save changes'}</button>
            <Link to="/admin/banners" className="btn-outline">Cancel</Link>
          </div>
        </form>

        <div className="xl:sticky xl:top-6 xl:self-start">
          <p className="label">Live preview</p>
          <ScaledPreview banner={previewBanner} />
          <p className="mt-2 text-xs text-muted">Shown at desktop size. On phones the picture moves under the text.</p>
        </div>
      </div>
    </>
  );
}
