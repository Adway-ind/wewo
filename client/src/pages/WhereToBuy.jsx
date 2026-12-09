import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, LocateFixed, MapPin, Navigation, Phone, Search, Store, X } from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { useSettings } from '../context/AppContext';
import { ErrorNote, PageHero, Spinner, usePageTitle } from '../components/ui';
import { Reveal } from '../components/Brand';
import { directionsUrl, km, kmLabel, myLocation } from '../utils/geo';
import { scrollToTarget } from '../lib/smooth';

const ShopMap = lazy(() => import('../components/ShopMap'));
const tel = (p) => `tel:${p.replace(/[^\d+]/g, '')}`;

export default function WhereToBuy() {
  usePageTitle('Where to buy');
  const b = useSettings()?.business;
  const [shops, setShops] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [me, setMe] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [selected, setSelected] = useState(null);
  const mapBox = useRef(null);
  const list = useRef(null);

  useEffect(() => { api.get('/shops').then(({ data }) => setShops(data.shops)).catch((e) => setError(errorMessage(e))); }, []);

  const shown = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return (shops || [])
      .filter((s) => { const hay = [s.name, s.area, s.address, s.pincode].join(' ').toLowerCase(); return words.every((w) => hay.includes(w)); })
      .map((s) => ({ ...s, dist: me ? km(me, s) : null }))
      .sort((a, z) => (me ? a.dist - z.dist : 0));
  }, [shops, q, me]);

  async function locate() {
    setLocating(true);
    setLocError('');
    try {
      const pos = await myLocation();
      setMe(pos);
      setQ('');
      const nearest = (shops || []).map((s) => ({ id: s.id, d: km(pos, s) })).sort((a, z) => a.d - z.d)[0];
      if (nearest) setSelected(nearest.id);
      list.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setLocError(e.message); } finally { setLocating(false); }
  }

  function choose(id) {
    setSelected(id);
    // On phones the map sits above the list: bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches && mapBox.current) scrollToTarget(mapBox.current, { offset: -90 });
  }

  const none = shops && shops.length === 0;

  return (
    <>
      <PageHero kicker="Where to buy" title={<>Find WEWO <em className="font-normal text-gold-600">near you</em></>}>
        Shops that stock WEWO chapathi, poori, porotta and bhatura. Share your location to see the nearest one, or search by town or pincode.
      </PageHero>

      <section className="container-x py-14 sm:py-20">
        {error ? <ErrorNote>{error}</ErrorNote> : shops == null ? <div className="grid h-80 place-items-center"><Spinner /></div> : none ? (
          <Reveal className="mx-auto max-w-2xl rounded-[2rem] border border-line bg-cream/60 p-8 text-center sm:p-12">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-navy"><Store className="h-7 w-7" /></span>
            <h2 className="font-display mt-6 text-3xl font-semibold text-navy">Our shop list is coming soon</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">We're adding the shops that sell WEWO. Until then, call us and we'll tell you the nearest one.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {b?.phone && <a href={tel(b.phone)} className="btn-navy px-6 py-3"><Phone className="h-4 w-4" /> Call {b.phone}</a>}
              <Link to="/products" className="btn-outline bg-transparent px-6 py-3">See our breads <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(340px,420px)_1fr] lg:gap-8">
            {/* Map: first on phones, on the right (and sticky) on desktop */}
            <div ref={mapBox} className="lg:order-2">
              <div className="lg:sticky lg:top-24">
                <Suspense fallback={<div className="grid h-[340px] place-items-center rounded-3xl border border-line bg-off sm:h-[440px] lg:h-[calc(100vh-8rem)]"><Spinner /></div>}>
                  <ShopMap shops={shown} me={me} selected={selected} onSelect={setSelected} className="h-[340px] sm:h-[440px] lg:h-[calc(100vh-8rem)] lg:max-h-[720px]" />
                </Suspense>
              </div>
            </div>

            <div className="lg:order-1">
              <button onClick={locate} disabled={locating} className="btn-gold w-full py-3.5">
                {locating ? <Spinner className="h-4 w-4" /> : <LocateFixed className="h-4 w-4" />} {me ? 'Update my location' : 'Find the nearest shop to me'}
              </button>
              {locError && <p className="mt-2 text-sm font-medium text-red-700">{locError}</p>}

              <label className="relative mt-4 block">
                <span className="sr-only">Search shops</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input className="input pl-11 pr-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by town, shop or pincode" />
                {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-navy" aria-label="Clear search"><X className="h-4 w-4" /></button>}
              </label>

              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-muted" aria-live="polite">
                {shown.length} {shown.length === 1 ? 'shop' : 'shops'}{me ? ', nearest first' : ''}
              </p>

              <ul ref={list} className="mt-3 space-y-3 lg:max-h-[calc(100vh-17rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-1" data-lenis-prevent="">
                {shown.length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">No shops match "{q}". Try another town or pincode.</li>}
                {shown.map((s, i) => {
                  const on = s.id === selected;
                  return (
                    <li key={s.id}>
                      <div className={`rounded-2xl border p-4 transition ${on ? 'border-gold bg-gold-light/40 shadow-[0_14px_30px_-22px_rgba(11,40,71,.6)]' : 'border-line bg-white hover:border-gold/60'}`}>
                        <button onClick={() => choose(s.id)} className="flex w-full items-start gap-3 text-left" aria-pressed={on}>
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-gold text-navy' : 'bg-cream text-gold-600'}`}><Store className="h-5 w-5" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-navy">{s.name}</span>
                              {me && i === 0 && !q && <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">Nearest</span>}
                            </span>
                            <span className="mt-1 flex gap-1.5 text-sm leading-snug text-muted"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />{[s.address, s.pincode].filter(Boolean).join(', ')}</span>
                            {s.hours && <span className="mt-1 flex items-center gap-1.5 text-xs text-muted"><Clock className="h-3.5 w-3.5 text-gold-600" />{s.hours}</span>}
                          </span>
                          {s.dist != null && <span className="shrink-0 text-sm font-extrabold text-navy">{kmLabel(s.dist)}</span>}
                        </button>
                        <div className="mt-3 flex flex-wrap gap-2 pl-[3.25rem]">
                          <a href={directionsUrl(s)} target="_blank" rel="noreferrer" className="btn-navy px-4 py-2 text-xs"><Navigation className="h-3.5 w-3.5" /> Directions</a>
                          {s.phone && <a href={tel(s.phone)} className="btn-outline px-4 py-2 text-xs"><Phone className="h-3.5 w-3.5" /> Call shop</a>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-muted">Stock can run out during the day. If you're travelling far, call the shop first.</p>
            </div>
          </div>
        )}
      </section>

      {/* For shop owners */}
      <section className="container-x pb-6">
        <div className="grain grain-dark relative overflow-hidden rounded-[2rem] bg-navy p-8 text-white sm:p-12">
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Own a shop?</p>
              <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">Stock WEWO in your store</h2>
              <p className="mt-2 max-w-lg text-white/70">Ask us about regular supply, and we'll add your shop to this map so customers can find you.</p>
            </div>
            <Link to="/contact?topic=wholesale" className="btn-gold shrink-0 px-6 py-3">Ask about supply <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
