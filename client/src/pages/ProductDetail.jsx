import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight, Phone, MessageSquareText, MessageCircle, Package, Check, ChefHat, Play, MapPin,
  Wheat, AlertTriangle, Snowflake, Flame, CalendarClock, BadgeCheck, Store, Hotel, Truck, ArrowRight,
} from 'lucide-react';
import { api, errorMessage } from '../services/api';
import { useSettings } from '../context/AppContext';
import { ProductImage } from '../components/ProductArt';
import ProductCard from '../components/ProductCard';
import CookingGuide from '../components/CookingGuide';
import { ErrorNote, Loading, usePageTitle } from '../components/ui';
import { useJsonLd } from '../lib/seo';
import { scrollToTarget } from '../lib/smooth';
import { Reveal, WheatStalk } from '../components/Brand';

const STORAGE_LABEL = { ambient: 'Store at room temperature', chilled: 'Keep refrigerated', frozen: 'Keep frozen' };
const GUIDE_LANGS = [['en', 'English'], ['hi', 'हिन्दी'], ['ml', 'മലയാളം']];

/** Google Product data. No price or offer: WEWO sells through shops and enquiries. */
const productLd = (p) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `WEWO ${p.name}`,
  description: p.shortDescription || undefined,
  image: (p.images || []).map((src) => new URL(src, window.location.origin).href),
  brand: { '@type': 'Brand', name: 'WEWO' },
  manufacturer: { '@type': 'Organization', name: 'WEWO Foods (Wheat Wonder Foods)' },
  category: p.category?.name || 'Wheat breads',
  url: `${window.location.origin}/products/${p.slug}`,
});

const packLine = (v) => [v.packSize, v.netWeight, v.piecesPerPack && `${v.piecesPerPack} pcs`].filter(Boolean).join(' · ');
// Clear both the site header and the sticky section menu below it.
const jump = (id) => scrollToTarget(document.getElementById(id), { offset: -128 });

/** Sticky in-page menu that highlights the section you are reading. */
function SectionNav({ items }) {
  const [active, setActive] = useState(items[0]?.id);
  const ids = items.map((i) => i.id).join(',');
  useEffect(() => {
    // The current section is the last one whose top has passed just under the sticky menu.
    let frame = 0;
    const update = () => {
      frame = 0;
      const list = ids.split(',').map((id) => document.getElementById(id)).filter(Boolean);
      const current = list.filter((el) => el.getBoundingClientRect().top <= 150).pop() || list[0];
      if (current) setActive(current.id);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [ids]);
  const bar = useRef(null);
  useEffect(() => { // on phones the menu scrolls sideways: keep the highlighted item in view
    const el = bar.current?.querySelector('[aria-current]');
    if (el) bar.current.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' });
  }, [active]);
  return (
    <nav aria-label="On this page" className="sticky top-16 z-30 border-y border-line bg-white/90 backdrop-blur-xl">
      <div ref={bar} className="container-x relative flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {items.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => jump(i.id)}
            aria-current={active === i.id ? 'true' : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${active === i.id ? 'bg-navy text-white' : 'text-muted hover:bg-cream hover:text-navy'}`}
          >
            <i.icon className="h-4 w-4" /> {i.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const settings = useSettings();
  const business = settings?.business;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    setData(null);
    setError('');
    setImgIdx(0);
    api.get(`/products/${slug}`).then(({ data: d }) => setData(d)).catch((e) => setError(errorMessage(e)));
  }, [slug]);

  const product = data?.product;
  usePageTitle(product && `${product.name} from Kattappana`, product && {
    description: [product.shortDescription, `WEWO ${product.name} is made in Kattappana, Idukki, Kerala. Find a shop near you or enquire for bulk supply.`].filter(Boolean).join(' '),
    image: product.images?.[0],
  });
  useJsonLd('product', product && productLd(product));
  useJsonLd('breadcrumb', product && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ['Products', '/products'], [product.name, `/products/${product.slug}`]].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: window.location.origin + path })),
  });

  if (error) return <div className="container-x py-16"><ErrorNote>{error}</ErrorNote></div>;
  if (!product) return <Loading />;

  const facts = [
    { label: 'Ingredients', value: product.ingredients, icon: Wheat },
    { label: 'Allergens', value: product.allergens, icon: AlertTriangle },
    { label: 'Storage', value: product.storageInstructions || STORAGE_LABEL[product.storageType], icon: Snowflake },
    { label: 'How to prepare', value: product.preparation, icon: Flame },
    { label: 'Shelf life', value: product.shelfLife, icon: CalendarClock },
    { label: 'FSSAI', value: product.fssaiInfo, icon: BadgeCheck },
  ].filter((f) => f.value);
  const packs = product.variants;
  const digits = business?.phone?.replace(/\D/g, '').slice(-10);
  const tel = digits && `tel:+91${digits}`;
  const whatsapp = digits && `https://wa.me/91${digits}?text=${encodeURIComponent(`Hi WEWO, I'm interested in ${product.name}.`)}`;
  const enquire = `/contact?product=${encodeURIComponent(product.slug)}`;
  const guideLangs = GUIDE_LANGS.filter(([k]) => product.cookingSteps?.[k]?.length).map(([, l]) => l);
  const hasGuide = !!product.youtubeId || guideLangs.length > 0;
  const images = product.images || [];

  const highlights = [
    { icon: MapPin, text: 'Made in Kattappana, Idukki' },
    STORAGE_LABEL[product.storageType] && { icon: Snowflake, text: STORAGE_LABEL[product.storageType] },
    packs.length > 0 && { icon: Package, text: `${packs.length} pack ${packs.length === 1 ? 'size' : 'sizes'}` },
    hasGuide && { icon: ChefHat, text: 'Cooking guide included' },
  ].filter(Boolean);

  const sections = [
    { id: 'overview', label: 'Overview', icon: Wheat },
    hasGuide && { id: 'how-to-cook', label: 'How to cook', icon: ChefHat },
    { id: 'buy', label: 'Bulk & enquiry', icon: Store },
    data.related?.length > 0 && { id: 'related', label: 'More breads', icon: Package },
  ].filter(Boolean);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="grain relative overflow-hidden bg-cream">
        <WheatStalk className="pointer-events-none absolute -right-10 top-10 hidden h-[28rem] w-auto text-gold/15 lg:block" strokeWidth={1} />
        <nav className="container-x relative flex items-center gap-1.5 pt-6 text-xs text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-navy">Home</Link><ChevronRight className="h-3 w-3" />
          <Link to="/products" className="hover:text-navy">Products</Link><ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-navy">{product.name}</span>
        </nav>

        <div className="container-x relative grid gap-10 pb-14 pt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-20">
          {/* Gallery */}
          <div>
            <Reveal img className="relative aspect-square overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-45px_rgba(11,40,71,.55)] ring-1 ring-line">
              <ProductImage product={{ ...product, images: images.slice(imgIdx) }} imgClassName="object-[center_70%]" />
            </Reveal>
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button key={src} onClick={() => setImgIdx(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition ${i === imgIdx ? 'border-gold shadow-md' : 'border-transparent opacity-70 hover:opacity-100'}`} aria-label={`Photo ${i + 1}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col lg:py-4">
            <span className="kicker">WEWO {product.category?.name || 'Wheat breads'}</span>
            <h1 className="font-display mt-4 text-5xl font-semibold leading-[0.95] text-navy sm:text-6xl lg:text-7xl">{product.name}</h1>
            {product.shortDescription && <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{product.shortDescription}</p>}

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Highlights">
              {highlights.map((h) => (
                <li key={h.text} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-navy ring-1 ring-line">
                  <h.icon className="h-4 w-4 text-gold-600" /> {h.text}
                </li>
              ))}
            </ul>

            {packs.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Available packs</p>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2" aria-label="Packs">
                  {packs.map((v) => (
                    <li key={v.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-line">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold"><Package className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-navy">{v.name}</span>
                        <span className="mt-0.5 block text-xs text-muted">{packLine(v) || 'Pack details coming soon'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link to={enquire} className="btn-navy py-4"><MessageSquareText className="h-4 w-4" /> Enquire now</Link>
              {tel && <a href={tel} className="btn-gold py-4"><Phone className="h-4 w-4" /> Call {business.phone}</a>}
            </div>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center justify-center gap-2 rounded-full py-2 text-sm font-bold text-emerald-700 hover:text-emerald-800">
                <MessageCircle className="h-4 w-4" /> Or message us on WhatsApp
              </a>
            )}

            {hasGuide && (
              <button type="button" onClick={() => jump('how-to-cook')} className="group mt-6 flex items-center gap-4 rounded-3xl bg-navy p-3 pr-5 text-left text-white shadow-[0_30px_60px_-35px_rgba(11,40,71,.8)] transition hover:-translate-y-0.5">
                <span className="relative grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-navy-700">
                  {product.youtubeId
                    ? <img src={`https://i.ytimg.com/vi/${product.youtubeId}/mqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
                    : <ChefHat className="h-7 w-7 text-gold" />}
                  {product.youtubeId && <span className="relative grid h-8 w-8 place-items-center rounded-full bg-gold text-navy"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{product.youtubeId ? 'Watch how to cook' : 'How to cook'} {product.name}</span>
                  {guideLangs.length > 0 && <span className="mt-0.5 block text-sm text-white/65">Step by step in {guideLangs.join(' · ')}</span>}
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-gold transition group-hover:translate-x-1" />
              </button>
            )}
          </div>
        </div>
      </section>

      <SectionNav items={sections} />

      {/* ---------- Overview ---------- */}
      <section id="overview" className="container-x py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <Reveal>
            <span className="kicker">The details</span>
            <h2 className="font-display mt-4 text-4xl font-semibold text-navy sm:text-5xl">About <em className="font-normal text-gold-600">{product.name}</em></h2>
            <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted">{product.description || product.shortDescription}</p>
          </Reveal>
          <Reveal delay={100}>
            {facts.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {facts.map((f) => (
                  <div key={f.label} className={`rounded-3xl border border-line bg-white p-5 transition hover:border-gold/60 hover:shadow-[0_20px_40px_-30px_rgba(11,40,71,.5)] ${f.value.length > 90 || facts.length === 1 ? 'sm:col-span-2' : ''}`}>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-light text-navy"><f.icon className="h-5 w-5" /></span>
                    <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-gold-600">{f.label}</p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">{f.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-gold/50 bg-cream p-6 text-sm text-muted">
                Ingredients, storage and shelf-life details for {product.name} will be added here soon. <Link to={enquire} className="font-semibold text-navy underline underline-offset-2">Ask us</Link> if you need them now.
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <CookingGuide product={product} />

      {/* ---------- Bulk & enquiry ---------- */}
      <section id="buy" className="container-x pt-20">
        <Reveal className="grain relative overflow-hidden rounded-[2.5rem] bg-navy px-6 py-12 text-white sm:px-12 lg:px-16">
          <WheatStalk className="pointer-events-none absolute -bottom-6 right-6 h-64 w-auto text-gold/20" strokeWidth={1} />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">For homes and businesses</span>
              <h2 className="font-display mt-4 text-4xl font-semibold leading-tight sm:text-5xl">Need {product.name} for your shop, hotel or canteen?</h2>
              <p className="mt-4 max-w-xl text-white/70">Tell us what you need and our team will get back to you with pack sizes, availability in your area and regular supply.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={enquire} className="btn-gold py-3.5"><MessageSquareText className="h-4 w-4" /> Enquire about {product.name}</Link>
                <Link to="/where-to-buy" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-bold transition hover:bg-white/10"><MapPin className="h-4 w-4" /> Find a shop near you</Link>
              </div>
            </div>
            <ul className="grid gap-3">
              {[
                { icon: Store, t: 'Shops & supermarkets', d: 'Retail packs for your shelves' },
                { icon: Hotel, t: 'Hotels & canteens', d: 'Bulk and regular supply' },
                { icon: Truck, t: 'Distributors', d: 'Partnerships across Idukki' },
              ].map((x) => (
                <li key={x.t} className="flex items-center gap-4 rounded-2xl bg-white/[.06] p-4 ring-1 ring-white/10">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold text-navy"><x.icon className="h-5 w-5" /></span>
                  <span>
                    <span className="block font-bold">{x.t}</span>
                    <span className="block text-sm text-white/60">{x.d}</span>
                  </span>
                  <Check className="ml-auto h-5 w-5 text-gold" />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ---------- Related ---------- */}
      {data.related?.length > 0 && (
        <section id="related" className="container-x pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker">More from WEWO</span>
              <h2 className="font-display mt-4 text-4xl font-semibold text-navy">You may also <em className="font-normal text-gold-600">like</em></h2>
            </div>
            <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:text-gold-600">All products <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {data.related.map((p, i) => <Reveal key={p.id} delay={i * 100} className="h-full"><ProductCard product={p} /></Reveal>)}
          </div>
        </section>
      )}
    </>
  );
}
