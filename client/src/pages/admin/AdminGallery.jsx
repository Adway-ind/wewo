import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, ImagePlus, Trash2, Eye, EyeOff, Images } from 'lucide-react';
import { api, errorMessage } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { Empty, ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { AdminTitle } from './AdminLayout';

const MAX_MB = 8;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function PhotoCard({ photo, onSaved, onDeleted }) {
  const toast = useToast();
  const [f, setF] = useState({ caption: photo.caption || '', category: photo.category || '', sortOrder: photo.sortOrder ?? 0, isActive: photo.isActive });
  const [busy, setBusy] = useState(false);
  const dirty = f.caption !== (photo.caption || '') || f.category !== (photo.category || '') || Number(f.sortOrder) !== photo.sortOrder || f.isActive !== photo.isActive;

  async function save(patch) {
    setBusy(true);
    try {
      const { data } = await api.put(`/admin/gallery/${photo.id}`, { ...f, ...patch, sortOrder: Number(f.sortOrder) || 0 });
      onSaved(data.photo);
      if (patch) setF((x) => ({ ...x, ...patch }));
      toast('Photo saved');
    } catch (err) { toast(errorMessage(err), 'error'); } finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm('Delete this photo from the gallery? This cannot be undone.')) return;
    try { await api.delete(`/admin/gallery/${photo.id}`); onDeleted(photo.id); toast('Photo deleted'); } catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <div className={`card overflow-hidden ${photo.isActive ? '' : 'opacity-70'}`}>
      <div className="relative aspect-[4/3] bg-off">
        <img src={photo.imageUrl} alt={photo.caption || ''} loading="lazy" className="h-full w-full object-cover" />
        {!photo.isActive && <span className="absolute left-3 top-3 rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold text-white">Hidden</span>}
        <a href={photo.imageUrl} target="_blank" rel="noreferrer" className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-navy shadow" aria-label="Open full size"><ExternalLink className="h-3.5 w-3.5" /></a>
      </div>
      <div className="space-y-3 p-4">
        <Field label="Caption"><input className="input" maxLength={160} value={f.caption} onChange={(e) => setF({ ...f, caption: e.target.value })} placeholder="e.g. Fresh poori batch" /></Field>
        <div className="grid grid-cols-[1fr_88px] gap-3">
          <Field label="Group"><input className="input" list="gallery-groups" maxLength={40} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="e.g. Kitchen" /></Field>
          <Field label="Order"><input className="input" type="number" min="0" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: e.target.value })} /></Field>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex gap-2">
            <button className="btn-navy px-4 py-2 text-xs" disabled={busy || !dirty} onClick={() => save()}>Save</button>
            <button className="btn-outline px-3 py-2 text-xs" disabled={busy} onClick={() => save({ isActive: !f.isActive })}>
              {f.isActive ? <><EyeOff className="h-3.5 w-3.5" /> Hide</> : <><Eye className="h-3.5 w-3.5" /> Show</>}
            </button>
          </div>
          <button className="btn-ghost px-2 py-2 text-xs text-red-700" onClick={remove}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminGallery() {
  usePageTitle('Gallery');
  const toast = useToast();
  const [photos, setPhotos] = useState(null);
  const [error, setError] = useState('');
  const [group, setGroup] = useState('');
  const [progress, setProgress] = useState(null);
  const input = useRef(null);

  const load = useCallback(() => api.get('/admin/gallery').then(({ data }) => setPhotos(data.photos)).catch((e) => setError(errorMessage(e))), []);
  useEffect(() => { load(); }, [load]);
  const groups = [...new Set((photos || []).map((p) => p.category).filter(Boolean))].sort();

  async function upload(files) {
    const list = [...files];
    const bad = list.filter((f) => !TYPES.includes(f.type) || f.size > MAX_MB * 1024 * 1024);
    const good = list.filter((f) => !bad.includes(f));
    if (bad.length) toast(`${bad.length} file(s) skipped: use JPG, PNG or WebP under ${MAX_MB} MB`, 'error');
    if (!good.length) return;
    let done = 0;
    let failed = 0;
    setProgress({ done, total: good.length });
    for (const file of good) {
      const fd = new FormData();
      fd.append('image', file);
      if (group.trim()) fd.append('category', group.trim());
      try { await api.post('/admin/gallery', fd); } catch { failed += 1; }
      done += 1;
      setProgress({ done, total: good.length });
    }
    setProgress(null);
    if (input.current) input.current.value = '';
    toast(failed ? `${good.length - failed} added, ${failed} failed` : `${good.length} photo(s) added`, failed ? 'error' : undefined);
    load();
  }

  return (
    <>
      <AdminTitle kicker="Website" icon={Images} title="Gallery" actions={<a href="/gallery" target="_blank" rel="noreferrer" className="btn-outline"><ExternalLink className="h-4 w-4" /> View gallery page</a>}>
        Photos shown on the website's Gallery page. Lower order numbers come first; hidden photos stay here but are not shown.
      </AdminTitle>

      <div
        className="card mb-6 flex flex-col gap-4 border-2 border-dashed border-gold/60 bg-cream/60 p-5 sm:flex-row sm:items-end"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (!progress) upload(e.dataTransfer.files); }}
      >
        <div className="flex-1">
          <p className="flex items-center gap-2 font-extrabold text-navy"><ImagePlus className="h-5 w-5 text-gold-600" /> Add photos</p>
          <p className="mt-1 text-xs text-muted">Choose one or more photos, or drop them here. JPG, PNG or WebP, up to {MAX_MB} MB each.</p>
        </div>
        <Field label="Group for these photos (optional)" className="sm:w-60">
          <input className="input" list="gallery-groups" maxLength={40} value={group} onChange={(e) => setGroup(e.target.value)} placeholder="e.g. Kitchen, Products" />
          <datalist id="gallery-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
        </Field>
        <label className={`btn-navy cursor-pointer ${progress ? 'pointer-events-none opacity-60' : ''}`}>
          {progress ? `Uploading ${progress.done}/${progress.total}…` : 'Choose photos'}
          <input ref={input} type="file" accept={TYPES.join(',')} multiple className="sr-only" disabled={!!progress} onChange={(e) => upload(e.target.files)} />
        </label>
      </div>

      <ErrorNote>{error}</ErrorNote>
      {!photos ? <Loading /> : !photos.length ? <Empty title="No photos yet">Add your first photos above. They appear on the Gallery page straight away.</Empty> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((p) => (
            <PhotoCard
              key={p.id} photo={p}
              onSaved={(np) => setPhotos((list) => list.map((x) => (x.id === np.id ? np : x)))}
              onDeleted={(id) => setPhotos((list) => list.filter((x) => x.id !== id))}
            />
          ))}
        </div>
      )}
    </>
  );
}
