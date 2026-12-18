import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Eye, EyeOff, LocateFixed, MapPin, Plus, Store, Trash2 } from 'lucide-react';
import { api, errorMessage } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { Empty, ErrorNote, Field, Loading, usePageTitle } from '../../components/ui';
import { coordsFrom, mapsUrl, myLocation } from '../../utils/geo';
import { AdminTitle } from './AdminLayout';

const BLANK = { name: '', area: '', address: '', pincode: '', phone: '', hours: '', lat: '', lng: '', sortOrder: 0, isActive: true };
const asForm = (s) => ({ ...BLANK, ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v ?? ''])) });

/* Add / edit form for one shop. */
function ShopForm({ shop, onSaved, onDeleted, onCancel }) {
  const toast = useToast();
  const isNew = !shop?.id;
  const [f, setF] = useState(() => asForm(shop || {}));
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const hasSpot = f.lat !== '' && f.lng !== '';

  function fromLink(text) {
    setLink(text);
    if (!text.trim()) return;
    const c = coordsFrom(text);
    if (c) { setF((x) => ({ ...x, ...c })); toast('Location taken from the link'); }
  }
  async function here() {
    try { const c = await myLocation(); setF((x) => ({ ...x, ...c })); toast('Location set to where you are now'); } catch (e) { toast(e.message, 'error'); }
  }

  async function save(patch) {
    setBusy(true);
    try {
      const body = { ...f, ...patch, sortOrder: Number(f.sortOrder) || 0 };
      const { data } = isNew ? await api.post('/admin/shops', body) : await api.put(`/admin/shops/${shop.id}`, body);
      onSaved(data.shop, isNew);
      if (isNew) { setF(asForm({})); setLink(''); } else if (patch) setF((x) => ({ ...x, ...patch }));
      toast(isNew ? 'Shop added' : 'Shop saved');
    } catch (err) { toast(errorMessage(err), 'error'); } finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm(`Delete "${shop.name}" from the shop list? This cannot be undone.`)) return;
    try { await api.delete(`/admin/shops/${shop.id}`); onDeleted(shop.id); toast('Shop deleted'); } catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Shop name"><input className="input" required maxLength={120} value={f.name} onChange={set('name')} placeholder="Name on the shop board" /></Field>
        <Field label="Area / town"><input className="input" maxLength={80} value={f.area} onChange={set('area')} placeholder="e.g. Kattappana" /></Field>
      </div>
      <Field label="Address"><textarea className="input min-h-[72px]" required maxLength={300} value={f.address} onChange={set('address')} placeholder="Building, road, landmark" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Pincode"><input className="input" inputMode="numeric" maxLength={6} value={f.pincode} onChange={set('pincode')} /></Field>
        <Field label="Shop phone (optional)"><input className="input" type="tel" maxLength={20} value={f.phone} onChange={set('phone')} /></Field>
        <Field label="Opening hours (optional)"><input className="input" maxLength={120} value={f.hours} onChange={set('hours')} placeholder="e.g. 7 am – 9 pm" /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-off/60 p-4">
        <p className="flex items-center gap-2 text-sm font-extrabold text-navy"><MapPin className="h-4 w-4 text-gold-600" /> Pin on the map</p>
        <p className="mt-1 text-xs text-muted">In Google Maps, find the shop, tap Share and copy the link, then paste it here. Short links (maps.app.goo.gl) don't include the location: open them first and copy the long link from the address bar. Or stand at the shop and press "Use my location".</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input className="input" value={link} onChange={(e) => fromLink(e.target.value)} placeholder="Paste a Google Maps link, or 9.7489, 77.1165" />
          <button type="button" className="btn-outline" onClick={here}><LocateFixed className="h-4 w-4" /> Use my location</button>
        </div>
        {link.trim() && !coordsFrom(link) && <p className="mt-2 text-xs font-semibold text-red-700">No location found in that link. Open it, then copy the long link from the address bar.</p>}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-sm">
          <Field label="Latitude"><input className="input" required inputMode="decimal" value={f.lat} onChange={set('lat')} /></Field>
          <Field label="Longitude"><input className="input" required inputMode="decimal" value={f.lng} onChange={set('lng')} /></Field>
        </div>
        {hasSpot && <a href={mapsUrl(f)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-gold-600 hover:underline">Check this spot on Google Maps <ExternalLink className="h-3 w-3" /></a>}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-2">
          {!isNew && <Field label="Order" className="w-24"><input className="input" type="number" min="0" value={f.sortOrder} onChange={set('sortOrder')} /></Field>}
          <button className="btn-navy" disabled={busy}>{isNew ? <><Plus className="h-4 w-4" /> Add shop</> : 'Save'}</button>
          {!isNew && (
            <button type="button" className="btn-outline" disabled={busy} onClick={() => save({ isActive: !f.isActive })}>
              {f.isActive ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Show</>}
            </button>
          )}
          {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Close</button>}
        </div>
        {!isNew && <button type="button" className="btn-ghost text-red-700" onClick={remove}><Trash2 className="h-4 w-4" /> Delete</button>}
      </div>
    </form>
  );
}

export default function AdminShops() {
  usePageTitle('Where to buy');
  const [shops, setShops] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(() => api.get('/admin/shops').then(({ data }) => setShops(data.shops)).catch((e) => setError(errorMessage(e))), []);
  useEffect(() => { load(); }, [load]);

  const saved = (shop, isNew) => {
    setShops((list) => (isNew ? [...(list || []), shop] : list.map((s) => (s.id === shop.id ? shop : s))));
    if (isNew) setAdding(false);
  };

  return (
    <>
      <AdminTitle
        kicker="Website" icon={Store}
        title="Where to buy"
        actions={<>
          <a href="/where-to-buy" target="_blank" rel="noreferrer" className="btn-outline"><ExternalLink className="h-4 w-4" /> View page</a>
          {!adding && <button className="btn-gold" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add shop</button>}
        </>}
      >
        Shops that sell WEWO products. They appear on the website's "Where to buy" map, so customers can find the nearest one. Hidden shops stay here but are not shown.
      </AdminTitle>

      {adding && (
        <div className="card mb-6 border-2 border-gold/60 p-5">
          <p className="mb-4 flex items-center gap-2 font-extrabold text-navy"><Store className="h-5 w-5 text-gold-600" /> New shop</p>
          <ShopForm onSaved={saved} onCancel={() => setAdding(false)} />
        </div>
      )}

      {error ? <ErrorNote>{error}</ErrorNote> : shops == null ? <Loading /> : shops.length === 0 ? (
        !adding && <Empty title="No shops yet" action={<button className="btn-gold" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add the first shop</button>}>Add the shops that stock WEWO and they'll show on the "Where to buy" map.</Empty>
      ) : (
        <div className="space-y-3">
          {shops.map((s) => (
            <div key={s.id} className={`card overflow-hidden ${s.isActive ? '' : 'opacity-70'}`}>
              <button className="flex w-full items-center gap-4 p-4 text-left" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cream text-gold-600"><Store className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-navy">{s.name}{!s.isActive && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">Hidden</span>}</span>
                  <span className="block truncate text-xs text-muted">{[s.area, s.address, s.pincode].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="text-xs font-bold text-gold-600">{open === s.id ? 'Close' : 'Edit'}</span>
              </button>
              {open === s.id && (
                <div className="border-t border-line p-5">
                  <ShopForm shop={s} onSaved={saved} onDeleted={(id) => { setShops((l) => l.filter((x) => x.id !== id)); setOpen(null); }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
