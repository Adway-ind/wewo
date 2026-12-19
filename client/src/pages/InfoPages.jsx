import { useEffect, useState } from 'react';
import { FSSAI_LICENCE } from '../lib/fssai';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Phone, Mail, MapPin, ShieldCheck, Factory, PackageCheck, Leaf, ArrowRight, ArrowUpRight, Store, Truck, Clock, X, MessageSquare, Wheat, Package, Sparkles, Home as HomeIcon, ShoppingBasket, UtensilsCrossed, CakeSlice, Handshake, BadgeIndianRupee, Network, DropletOff, Sprout } from 'lucide-react';
import { useSettings } from '../context/AppContext';
import EnquiryForm from '../components/EnquiryForm';
import { ProductImage } from '../components/ProductArt';
import { Notice, PageHero, usePageTitle } from '../components/ui';
import { Reveal, SealBadge, WheatStalk } from '../components/Brand';
import { POLICIES, POLICY_LINKS, POLICY_UPDATED } from '../content/policies';
import { scrollToTarget } from '../lib/smooth';

export function About() {
  usePageTitle('About WEWO');
  const values = [
    { t: 'Mission', d: 'To make good, convenient food that families and businesses can rely on every day.' },
    { t: 'Vision', d: 'To be the most trusted local food brand in Idukki, and beyond.' },
    { t: 'Quality', d: 'Good raw materials, hygienic processing and consistent batches.' },
    { t: 'Service', d: 'Timely supply and honest prices for homes, shops and distributors.' },
  ];
  return (
    <>
      <PageHero
        kicker="About WEWO"
        title={<>Wheat Wonder Foods, <em className="font-normal text-gold-600 lg:block">from Kattappana</em></>}
        image={{ src: '/images/about-wheat.webp', alt: 'Wheat grains in a sack, a bowl of flour and ears of wheat', width: 1120, height: 690 }}
      >
        A reliable food production and supply brand, bringing quality food products to homes and businesses across Idukki.
      </PageHero>

      <section className="container-x grid items-center gap-14 py-20 lg:grid-cols-[1.1fr_auto]">
        <Reveal>
          <span className="kicker">Our story</span>
          <h2 className="h-section">Good raw materials, clean making, <em className="font-normal text-gold-600">great taste</em></h2>
          <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
            <p>WEWO (Wheat Wonder Foods) is a food production and supply brand from Kattappana, supplying quality food products across Idukki.</p>
            <p>At WEWO we bring together good-quality raw materials, clean manufacturing and great taste to make products people love and trust. Every product is made with care for freshness, consistency and customer satisfaction.</p>
            <p>Today we make four wheat breads: Chapathi, Poori, Porotta and Bhatura. They go to families at home, and to shops, hotels, canteens and distributors who need a steady supply they can count on.</p>
          </div>
        </Reveal>
        <Reveal delay={150} className="mx-auto hidden lg:block"><SealBadge className="h-56 w-56" /></Reveal>
      </section>

      <section className="grain grain-dark relative overflow-hidden bg-navy py-20 text-white">
        {/* WEWO paddy artwork on both sides (left one mirrored), faint behind the content */}
        <img src="/brand/paddy.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-2 -left-10 hidden h-[92%] w-auto -scale-x-100 opacity-[0.22] md:block" />
        <img src="/brand/paddy.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-2 -right-10 h-[70%] w-auto opacity-[0.22] md:h-[92%]" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <span className="kicker text-gold">What drives us</span>
            <h2 className="font-display mt-4 text-4xl font-semibold leading-[1.05] sm:text-5xl">Four things we <em className="font-normal text-gold">hold on to</em></h2>
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[1.75rem] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((x, i) => (
              <Reveal key={x.t} delay={i * 100} className="group bg-navy p-8 transition duration-500 hover:bg-navy-700">
                <span className="font-display text-5xl font-semibold text-gold/40 transition group-hover:text-gold">0{i + 1}</span>
                <h3 className="font-display mt-6 text-2xl font-semibold">{x.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{x.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <AboutGlance />
      <AboutWhatWeDo />
      <AboutBreads />
      <AboutWhoWeServe />
      <AboutPromises />
      <AboutFindUs />
      <CtaBand />
    </>
  );
}

/* ---------- About page sections (facts from WEWO only) ---------- */

function AboutGlance() {
  const facts = [
    ['4', 'wheat breads', 'Chapathi, Poori, Porotta and Bhatura'],
    ['Kattappana', 'where we make them', 'Our kitchen is in Kattappana, Idukki'],
    ['Idukki', 'where we supply', 'Homes, shops and businesses across the district'],
    ['Near you', 'in local shops', 'Find the nearest shop on our Where to buy map'],
  ];
  return (
    <section className="border-y border-line bg-white">
      <div className="container-x grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {facts.map(([big, label, note], i) => (
          <Reveal key={label} delay={i * 80} className="px-2 py-8 lg:px-8">
            <p className="font-display text-3xl font-semibold text-navy">{big}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-gold-600">{label}</p>
            <p className="mt-2 text-sm text-muted">{note}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function AboutWhatWeDo() {
  const items = [
    { icon: Wheat, t: 'Wheat-based products', d: 'Everyday wheat breads made the way Kerala homes and kitchens like them.' },
    { icon: Package, t: 'Packaged food products', d: 'Packed securely so freshness, quality and safety hold until the pack is opened.' },
    { icon: Sparkles, t: 'Freshly processed items', d: 'Made fresh, in batches, under strict hygienic measures.' },
    { icon: Store, t: 'Retail & wholesale supply', d: 'Single packs for homes, and regular bulk supply for shops and businesses.' },
  ];
  return (
    <section className="container-x py-20">
      <Reveal className="max-w-2xl">
        <span className="kicker">What we do</span>
        <h2 className="h-section">From our kitchen <em className="font-normal text-gold-600">to your table</em></h2>
      </Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} delay={i * 90} className="card group p-7 transition duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_50px_-30px_rgba(11,40,71,.5)]">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-light text-navy transition group-hover:bg-gold"><Icon className="h-5 w-5" /></span>
            <h3 className="font-display mt-5 text-xl font-semibold text-navy">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function AboutBreads() {
  const [products, setProducts] = useState(null);
  useEffect(() => { api.get('/products').then(({ data }) => setProducts(data.products)).catch(() => setProducts([])); }, []);
  if (products && !products.length) return null;
  return (
    <section className="bg-cream py-20">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Reveal className="max-w-2xl">
            <span className="kicker">Our breads</span>
            <h2 className="h-section">Four breads, <em className="font-normal text-gold-600">made in Kattappana</em></h2>
          </Reveal>
          <Link to="/products" className="btn-ghost border border-line">All products <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(products || Array.from({ length: 4 }, () => null)).slice(0, 4).map((p, i) => (
            <Reveal key={p?.slug || i} delay={i * 90}>
              {p ? (
                <Link to={`/products/${p.slug}`} className="group block overflow-hidden rounded-3xl border border-line bg-white transition duration-500 hover:-translate-y-1 hover:border-gold">
                  <div className="aspect-[4/3] overflow-hidden bg-off"><ProductImage product={p} imgClassName="transition duration-700 group-hover:scale-105" /></div>
                  <div className="p-5">
                    <h3 className="font-display flex items-center justify-between text-xl font-semibold text-navy">{p.name} <ArrowUpRight className="h-4 w-4 text-gold-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{p.shortDescription}</p>
                  </div>
                </Link>
              ) : <div className="h-72 animate-pulse rounded-3xl bg-white" />}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutWhoWeServe() {
  const who = [
    { icon: HomeIcon, t: 'Homes', d: 'Pick up WEWO breads at a shop near you for everyday meals.', to: '/where-to-buy', cta: 'Where to buy' },
    { icon: ShoppingBasket, t: 'Shops & supermarkets', d: 'Regular stock for your shelves, supplied on time.', to: '/contact?topic=wholesale', cta: 'Wholesale enquiry' },
    { icon: UtensilsCrossed, t: 'Hotels, restaurants & canteens', d: 'Bulk breads for busy kitchens, every day.', to: '/contact?topic=wholesale', cta: 'Wholesale enquiry' },
    { icon: CakeSlice, t: 'Bakeries & caterers', d: 'Dependable supply for orders and events.', to: '/contact?topic=wholesale', cta: 'Wholesale enquiry' },
    { icon: Handshake, t: 'Distributors', d: 'Grow with a trusted local food brand in your area.', to: '/contact?topic=distributor', cta: 'Become a distributor' },
  ];
  return (
    <section className="container-x py-20">
      <Reveal className="max-w-2xl">
        <span className="kicker">Who we serve</span>
        <h2 className="h-section">Made for homes <em className="font-normal text-gold-600">and businesses</em></h2>
        <p className="mt-4 text-lg text-muted">Whether you need one pack for dinner or a regular order for your shop, we'll work out what suits you.</p>
      </Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {who.map(({ icon: Icon, t, d, to, cta }, i) => (
          <Reveal key={t} delay={i * 80} className="card flex flex-col p-6">
            <Icon className="h-7 w-7 text-gold-600" />
            <h3 className="mt-4 font-extrabold text-navy">{t}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{d}</p>
            <Link to={to} className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-navy underline-offset-4 hover:underline">{cta} <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function AboutPromises() {
  const promises = [
    { icon: ShieldCheck, t: 'Excellent quality', d: 'Quality, timely service and customer satisfaction in everything we do.' },
    { icon: Factory, t: 'Fresh, hygienic processing', d: 'Strict hygienic measures keep every batch pure, safe and fresh.' },
    { icon: PackageCheck, t: 'Secure packaging', d: 'Reliable packing protects freshness and safety until it reaches you.' },
    { icon: BadgeIndianRupee, t: 'Affordable prices', d: 'Good value without cutting corners on quality.' },
    { icon: Leaf, t: 'Great taste, every time', d: 'Consistent flavour and freshness, pack after pack.' },
    { icon: Network, t: 'Efficient distribution', d: 'A supply network built for timely delivery and steady availability.' },
  ];
  return (
    <section className="grain relative overflow-hidden border-y border-line bg-off py-20">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="kicker justify-center">Why WEWO</span>
          <h2 className="h-section">Our promise <em className="font-normal text-gold-600">in every pack</em></h2>
        </Reveal>
        <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={(i % 3) * 90} className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/60 bg-white text-navy"><Icon className="h-5 w-5" /></span>
              <div>
                <h3 className="font-extrabold text-navy">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutFindUs() {
  const b = useSettings()?.business;
  if (!b) return null;
  const tel = b.phone?.replace(/[^+\d]/g, '');
  const rows = [
    b.address && { icon: MapPin, label: 'Visit us', value: b.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`, ext: true },
    b.phone && { icon: Phone, label: 'Call us', value: b.phone, href: `tel:${tel}` },
    b.email && { icon: Mail, label: 'Email us', value: b.email, href: `mailto:${b.email}` },
    b.hours && { icon: Clock, label: 'Hours', value: b.hours },
  ].filter(Boolean);
  return (
    <section className="container-x pt-20">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <span className="kicker">Find us</span>
          <h2 className="h-section">Say hello <em className="font-normal text-gold-600">in Kattappana</em></h2>
          <p className="mt-4 max-w-md text-lg text-muted">Questions about our breads, a regular order, or becoming a distributor? Call, email or drop by.</p>
        </Reveal>
        <div className="grid gap-4">
          {rows.map(({ icon: Icon, label, value, href, ext }, i) => {
            const body = (<>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-light text-navy"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-[0.18em] text-gold-600">{label}</span>
                <span className="mt-1 block break-words font-semibold text-navy">{value}</span>
              </span>
            </>);
            return (
              <Reveal key={label} delay={i * 80}>
                {href
                  ? <a href={href} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined} className="card flex items-start gap-4 p-5 transition hover:border-gold">{body}</a>
                  : <div className="card flex items-start gap-4 p-5">{body}</div>}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* WEWO's two product promises, at the top of the Quality page. */
function QualityPromises() {
  const promises = [
    { icon: DropletOff, t: 'No added colour', d: 'Nothing is added to change how our breads look. The colour you see comes from the wheat and the cooking.' },
    { icon: Sprout, t: '100% natural', d: 'Made from natural ingredients, so you can serve it to your family every day with confidence.' },
  ];
  return (
    <section className="container-x pt-16">
      <div className="grid gap-5 md:grid-cols-2">
        {promises.map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} delay={i * 120} className="group relative overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:linear-gradient(to_left,#000,transparent_75%)]" style={{ backgroundImage: 'url(/brand/pattern-tile.svg)', backgroundSize: '68px 17px', filter: 'invert(1)' }} />
            <div className="relative flex items-start gap-6">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gold text-navy ring-8 ring-gold/15 transition duration-500 group-hover:scale-105"><Icon className="h-9 w-9" /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Our promise</p>
                <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">{t}</h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">{d}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* FSSAI licence band on the Quality page. */
function FssaiBand() {
  return (
    <section className="container-x pt-5">
      <Reveal className="relative overflow-hidden rounded-[1.75rem] bg-navy px-7 py-8 text-white sm:px-12 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'url(/brand/pattern-tile.svg)', backgroundSize: '68px 17px', filter: 'invert(1)' }} />
        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-10 sm:text-left">
          <img src="/brand/fssai-logo-white.webp" alt="FSSAI" width="237" height="118" className="h-16 w-auto shrink-0 sm:h-20" />
          <span aria-hidden="true" className="hidden h-16 w-px bg-white/20 sm:block" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">FSSAI licensed food business</p>
            <p className="mt-2 text-3xl font-semibold tracking-wide tabular-nums sm:text-4xl">
              <span className="text-white/70">Lic. No.</span> {FSSAI_LICENCE}
            </p>
            <p className="mt-2 text-sm text-white/65">Licensed by the Food Safety and Standards Authority of India.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* Shared closing band for the inner pages. */
function CtaBand({ title = <>Taste the <em className="font-normal">WEWO</em> difference</>, text = 'Explore our four wheat breads, or tell us what your home or business needs.', primary = ['View Products', '/products'], secondary = ['Send an enquiry', '/contact'] }) {
  return (
    <section className="container-x pt-20">
      <Reveal className="relative overflow-hidden rounded-[2rem] bg-gold px-8 py-12 text-navy sm:px-14">
        <WheatStalk className="pointer-events-none absolute -bottom-10 right-10 h-64 w-auto text-navy/15" strokeWidth={1.2} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{title}</h2>
            <p className="mt-3 max-w-xl text-navy/75">{text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={primary[1]} className="btn-navy px-7 py-3.5">{primary[0]} <ArrowRight className="h-4 w-4" /></Link>
            {secondary && <Link to={secondary[1]} className="btn border border-navy/25 px-7 py-3.5 text-navy hover:bg-navy hover:text-white">{secondary[0]}</Link>}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Quality() {
  usePageTitle('Quality & Production');
  const items = [
    { icon: Leaf, t: 'Raw materials', d: 'Good-quality wheat and ingredients from trusted suppliers.' },
    { icon: Factory, t: 'Hygienic production', d: 'Fresh processing under strict hygienic measures.' },
    { icon: PackageCheck, t: 'Packaging', d: 'Secure packaging that protects freshness until it reaches you.' },
    { icon: ShieldCheck, t: 'Licensing', d: `FSSAI licensed food business, Lic. No. ${FSSAI_LICENCE}.` },
  ];
  return (
    <>
      <PageHero
        kicker="Quality & Production"
        title={<>How WEWO <em className="font-normal text-gold-600 lg:block">makes your food</em></>}
        image={{ src: '/images/quality-wheat.webp', alt: 'A bowl of flour, ears of wheat and a sack of wheat grains', width: 1120, height: 746 }}
      >
        From good raw materials to secure packing, see how we make our wheat breads in Kattappana. No added colour, 100% natural, and FSSAI licensed.
      </PageHero>
      <QualityPromises />
      <FssaiBand />
      <section className="container-x py-20">
        <ol className="relative space-y-6 before:absolute before:bottom-8 before:left-8 before:top-8 before:w-px before:bg-gradient-to-b before:from-gold/0 before:via-gold/60 before:to-gold/0 before:content-[''] md:before:left-1/2">
          {items.map(({ icon: Icon, t, d }, i) => (
            <Reveal as="li" key={t} delay={i * 90} className={`relative grid items-center gap-6 md:grid-cols-2 ${i % 2 ? 'md:[&>div:first-child]:order-2' : ''}`}>
              <div className={`card ml-20 p-7 transition duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_50px_-30px_rgba(11,40,71,.5)] md:ml-0 ${i % 2 ? 'md:ml-14' : 'md:mr-14'}`}>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Step 0{i + 1}</p>
                <h2 className="font-display mt-2 text-2xl font-semibold text-navy">{t}</h2>
                <p className="mt-2 leading-relaxed text-muted">{d}</p>
              </div>
              <div className="hidden md:block" />
              <span className="absolute left-0 top-1/2 grid h-16 w-16 -translate-y-1/2 place-items-center rounded-full border border-gold/50 bg-cream text-navy shadow-sm md:left-1/2 md:-translate-x-1/2"><Icon className="h-6 w-6" /></span>
            </Reveal>
          ))}
        </ol>
      </section>
      <CtaBand title={<>See it in <em className="font-normal">every pack</em></>} text="Browse our four wheat breads and ask us anything about them." />
    </>
  );
}

const BUSINESS_TYPES = ['Shop / grocery', 'Supermarket', 'Hotel / restaurant / canteen', 'Bakery / caterer', 'Other'].map((v) => [v, v]);

/* The contact page's three forms; the switch at the top picks one. ?topic=wholesale|distributor opens that one. */
const FORMS = {
  contact: {
    tab: 'General enquiry', icon: MessageSquare,
    title: <>How can we <em className="font-normal text-gold-600">help?</em></>,
    intro: 'Questions about our breads, packs, ingredients or anything else.',
    submit: 'Send message', done: 'We have your message and will reply soon.',
    fields: (product) => [
      { k: 'name', label: 'Name *', required: true },
      { k: 'phone', label: 'Phone', type: 'tel', max: 20 },
      { k: 'email', label: 'Email', type: 'email' },
      { k: 'location', label: 'Town / area', max: 160 },
      { k: 'message', label: 'Message *', required: true, textarea: true, wide: true, placeholder: product ? `What would you like to know about ${product.name}? Pack, quantity, delivery…` : 'How can we help?' },
    ],
  },
  wholesale: {
    tab: 'Wholesale supply', icon: Store,
    title: <>Regular supply for <em className="font-normal text-gold-600">your business</em></>,
    intro: 'For shops, supermarkets, hotels, canteens, bakeries and caterers across Idukki.',
    steps: ['Tell us your business and what you need', 'We call to confirm packs, rates and delivery', 'Regular supply on your schedule'],
    submit: 'Send wholesale enquiry', done: 'Our team will contact you to discuss supply for your business.',
    fields: () => [
      { k: 'name', label: 'Your name *', required: true },
      { k: 'businessName', label: 'Business name *', required: true },
      { k: 'phone', label: 'Phone *', type: 'tel', required: true, max: 20 },
      { k: 'email', label: 'Email', type: 'email' },
      { k: 'subject', label: 'Type of business', options: BUSINESS_TYPES },
      { k: 'location', label: 'Town / area *', required: true, max: 160 },
      { k: 'quantity', label: 'Expected quantity', placeholder: 'e.g. 100 packs a week', max: 120, wide: true },
      { k: 'message', label: 'Which breads do you need? *', required: true, textarea: true, wide: true, placeholder: 'Chapathi, Poori, Porotta, Bhatura… pack sizes, delivery days' },
    ],
  },
  distributor: {
    tab: 'Become a distributor', icon: Truck,
    title: <>Grow with WEWO <em className="font-normal text-gold-600">in your area</em></>,
    intro: 'Supply WEWO breads to the shops and outlets you already serve.',
    steps: ['Tell us about your business and area', 'We talk about supply, territory and terms', 'Start supplying shops near you'],
    submit: 'Send application', done: 'Our team will review your details and contact you.',
    fields: () => [
      { k: 'name', label: 'Your name *', required: true },
      { k: 'businessName', label: 'Business name *', required: true },
      { k: 'phone', label: 'Phone *', type: 'tel', required: true, max: 20 },
      { k: 'email', label: 'Email', type: 'email' },
      { k: 'location', label: 'Area / towns you cover *', required: true, max: 160, wide: true },
      { k: 'message', label: 'About your business *', required: true, textarea: true, wide: true, placeholder: 'Vehicles, outlets you serve, brands you carry now' },
    ],
  },
};

export function Contact() {
  usePageTitle('Contact Us');
  const [params, setParams] = useSearchParams();
  const slug = params.get('product');
  const [product, setProduct] = useState(null);
  useEffect(() => {
    if (!slug) { setProduct(null); return; }
    api.get(`/products/${encodeURIComponent(slug)}`).then(({ data }) => setProduct(data.product)).catch(() => setProduct(null));
  }, [slug]);
  const tab = FORMS[params.get('topic')] ? params.get('topic') : 'contact';
  const form = FORMS[tab];
  const showProduct = tab === 'contact' && product;
  const switchTo = (t) => setParams((p) => { if (t === 'contact') p.delete('topic'); else p.set('topic', t); return p; }, { replace: true, preventScrollReset: true });
  const forgetProduct = () => { setProduct(null); setParams((p) => { p.delete('product'); return p; }, { replace: true, preventScrollReset: true }); };
  const b = useSettings()?.business;
  const items = b ? [
    { icon: Phone, l: 'Call us', v: b.phone, href: `tel:+91${b.phone.replace(/\D/g, '').slice(-10)}` },
    { icon: Mail, l: 'Email', v: b.email, href: `mailto:${b.email}` },
    { icon: MapPin, l: 'Visit', v: b.address, href: '#find-us' },
    { icon: Clock, l: 'Working hours', v: b.hours },
  ].filter((i) => i.v) : [];
  return (
    <>
      <PageHero kicker="Contact" image={{ src: '/images/banner-contact.webp', alt: 'Plates of poori and bhatura with chickpea curry', width: 1100, height: 717 }} title={<>Talk to <em className="font-normal text-gold-600">WEWO</em></>}>Questions about our breads, regular supply for your business, or becoming a distributor? Pick a form below, or just call.</PageHero>
      <section className="container-x grid gap-10 py-20 lg:grid-cols-[380px_1fr]">
        <Reveal className="grain grain-dark relative h-fit overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white">
          <WheatStalk className="pointer-events-none absolute -bottom-6 -right-4 h-56 w-auto text-gold/15" strokeWidth={1.1} />
          <p className="kicker text-gold">Reach us</p>
          <h2 className="font-display mt-4 text-3xl font-semibold">We'd love to <em className="font-normal text-gold">hear from you</em></h2>
          <ul className="relative mt-8 space-y-3">
            {items.map(({ icon: Icon, l, v, href }) => {
              const inner = (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-navy"><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0"><span className="block text-xs text-white/60">{l}</span><span className="block text-sm font-semibold [overflow-wrap:anywhere]">{v}</span></span>
                  {href && <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-white/40 transition group-hover:text-gold" />}
                </>
              );
              const cls = 'group flex items-center gap-4 rounded-2xl border border-white/10 p-3.5 transition hover:border-gold/60 hover:bg-white/5';
              return <li key={l}>{href ? <a href={href} className={cls}>{inner}</a> : <div className={cls}>{inner}</div>}</li>;
            })}
          </ul>
        </Reveal>
        <Reveal delay={120}>
          <div role="tablist" aria-label="Choose a form" className="grid gap-2 rounded-[1.25rem] border border-line bg-cream p-1.5 sm:grid-cols-3">
            {Object.entries(FORMS).map(([key, f]) => {
              const active = key === tab;
              const Icon = f.icon;
              return (
                <button
                  key={key} type="button" role="tab" aria-selected={active} aria-controls="contact-form" id={`tab-${key}`}
                  onClick={() => switchTo(key)}
                  className={`flex items-center justify-center gap-2 rounded-[0.9rem] px-4 py-3 text-sm font-semibold transition duration-300 ${active ? 'bg-navy text-white shadow-[0_12px_24px_-14px_rgba(11,40,71,.8)]' : 'text-navy hover:bg-white'}`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-gold' : 'text-gold-600'}`} /> {f.tab}
                </button>
              );
            })}
          </div>

          <div key={tab} id="contact-form" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8 animate-page-in">
            <h2 className="font-display text-3xl font-semibold text-navy">{form.title}</h2>
            <p className="mt-2 text-muted">{form.intro}</p>
            {form.steps && (
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {form.steps.map((s, i) => (
                  <li key={s} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-3 text-sm text-ink">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-xs font-extrabold text-navy">{i + 1}</span>{s}
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-6">
              {showProduct && (
                <div className="mb-4 flex items-center gap-3 rounded-2xl border border-gold/50 bg-cream p-3 pr-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white"><ProductImage product={product} imgClassName="object-[center_70%]" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">Your message is about</p>
                    <p className="truncate font-display text-lg font-semibold text-navy">{product.name}</p>
                  </div>
                  <button type="button" onClick={forgetProduct} className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-white hover:text-navy" aria-label={`Not about ${product.name}`}><X className="h-4 w-4" /></button>
                </div>
              )}
              <EnquiryForm
                key={`${tab}-${showProduct ? product.id : ''}`}
                payload={{ type: tab, ...(showProduct ? { productId: product.id } : {}) }}
                submitLabel={form.submit} done={form.done}
                fields={form.fields(showProduct ? product : null)}
              />
              <p className="mt-3 text-xs text-muted">{tab === 'contact' ? 'Give a phone number or an email so we can reply.' : 'Our team will call or email you back.'}</p>
            </div>
          </div>
        </Reveal>
      </section>
      <ContactMap />
    </>
  );
}

/* Map of WEWO on the contact page: the pinned shop location (Admin › Settings › WEWO location on the map), or Kattappana town until that is set. */
function ContactMap() {
  const settings = useSettings();
  const b = settings?.business;
  const o = settings?.ordering;
  if (!b?.address) return null;
  const pinned = o?.shopLat && o?.shopLng && Number.isFinite(Number(o.shopLat)) && Number.isFinite(Number(o.shopLng));
  // Google can't find the door number, so until the exact spot is pinned we show the town rather than a wrong pin.
  const where = pinned ? `${Number(o.shopLat)},${Number(o.shopLng)}` : 'Kattappana, Kerala 685515';
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(where)}&z=${pinned ? 17 : 14}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(where)}`;
  const open = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`;
  return (
    <section id="find-us" className="container-x scroll-mt-28">
      <Reveal className="relative overflow-hidden rounded-[2rem] border border-line bg-off">
        <iframe
          title="WEWO Foods on Google Maps" src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
          className="block h-[320px] w-full border-0 grayscale-[35%] sm:h-[480px]"
        />
        <div className="p-3 sm:pointer-events-none sm:absolute sm:bottom-6 sm:left-6 sm:max-w-sm sm:p-0">
          <div className="pointer-events-auto rounded-2xl bg-white/95 p-5 shadow-[0_24px_50px_-24px_rgba(11,40,71,.6)] backdrop-blur">
            <p className="kicker">Find us</p>
            <p className="font-display mt-2 text-xl font-semibold text-navy">WEWO Foods, Kattappana</p>
            <p className="mt-1 flex items-start gap-2 text-sm text-muted"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />{b.address}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-navy px-4 py-2.5 text-sm">Get directions <ArrowUpRight className="h-4 w-4" /></a>
              <a href={open} target="_blank" rel="noopener noreferrer" className="btn-ghost border border-line px-4 py-2.5 text-sm">Open in Google Maps</a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** Fills {name}, {email}, {phone}, {address} from Admin > Settings, and turns "Privacy Policy" in the terms into a link. */
function fill(text, b) {
  const t = text.replace(/\{(name|email|phone|address)\}/g, (_, k) => b?.[k] || DEFAULT_BIZ[k]);
  const parts = t.split(/(Privacy Policy)/);
  return parts.map((part, i) => (part === 'Privacy Policy' && i > 0
    ? <Link key={i} to="/policies/privacy" className="font-semibold text-navy underline decoration-gold underline-offset-4">Privacy Policy</Link>
    : part));
}
const DEFAULT_BIZ = { name: 'WEWO Foods', email: 'wheatwonderfoods@gmail.com', phone: '89216 26801', address: 'Kattappana, Idukki, Kerala' };

export function Policy() {
  const { key } = useParams();
  const active = POLICIES[key] ? key : 'privacy';
  const p = POLICIES[active];
  const b = useSettings()?.business;
  const slug = (i) => `section-${i + 1}`;
  usePageTitle(p.title);
  return (
    <>
      <PageHero kicker="Policies" image={{ src: '/brand/wewo-mark.webp', alt: '', width: 512, height: 512, className: 'mx-auto w-52' }} title={p.title} />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[280px_1fr] lg:gap-16">
        <aside className="h-fit space-y-6 lg:sticky lg:top-24">
          <nav aria-label="Policies">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {POLICY_LINKS.map(([k, l]) => (
                <li key={k}>
                  <Link to={`/policies/${k}`} className={`block rounded-full px-4 py-2 text-sm font-semibold transition lg:rounded-xl ${active === k ? 'bg-navy text-white' : 'text-slate-navy hover:bg-cream'}`}>{l}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="On this page" className="hidden rounded-2xl border border-line bg-off p-5 lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">On this page</p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {p.sections.map((s, i) => (
                <li key={s.h}><a href={`#${slug(i)}`} onClick={(e) => { e.preventDefault(); scrollToTarget(`#${slug(i)}`, { offset: -110 }); }} className="text-muted transition hover:text-navy">{s.h}</a></li>
              ))}
            </ol>
          </nav>
        </aside>
        <article className="max-w-3xl" key={active}>
          <p className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-1.5 text-sm font-semibold text-navy"><Clock className="h-4 w-4 text-gold-600" /> Last updated {POLICY_UPDATED}</p>
          <p className="mt-6 text-lg leading-relaxed text-ink">{fill(p.intro, b)}</p>
          <div className="mt-10 space-y-10">
            {p.sections.map((s, i) => (
              <section key={s.h} id={slug(i)} className="scroll-mt-28 border-t border-line pt-8">
                <h2 className="font-display flex items-baseline gap-4 text-2xl font-semibold text-navy">
                  <span className="text-base text-gold-600">{String(i + 1).padStart(2, '0')}</span>{s.h}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
                  {(s.p || []).map((t) => <p key={t}>{fill(t, b)}</p>)}
                  {s.list && (
                    <ul className="space-y-3">
                      {s.list.map((t) => (
                        <li key={t} className="flex gap-3"><span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /><span>{fill(t, b)}</span></li>
                      ))}
                    </ul>
                  )}
                  {(s.after || []).map((t) => <p key={t}>{fill(t, b)}</p>)}
                </div>
              </section>
            ))}
          </div>
          <div className="mt-12 rounded-3xl bg-navy p-7 text-white">
            <p className="font-display text-xl font-semibold">Questions about this policy?</p>
            <p className="mt-2 text-white/70">We're happy to help. Contact us and we'll reply within 7 working days.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`mailto:${b?.email || DEFAULT_BIZ.email}`} className="btn-gold px-5 py-2.5 text-sm"><Mail className="h-4 w-4" /> Email us</a>
              <Link to="/contact" className="btn-outline border-white/30 bg-transparent px-5 py-2.5 text-sm text-white hover:bg-white/10">Contact page</Link>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}

export function NotFound() {
  usePageTitle('Page not found', { noindex: true });
  return (
    <section className="grain relative overflow-hidden bg-cream py-28 text-center">
      <WheatStalk className="pointer-events-none absolute -bottom-10 left-[8%] hidden h-72 w-auto text-gold/30 md:block" strokeWidth={1.1} />
      <WheatStalk className="pointer-events-none absolute -bottom-10 right-[8%] hidden h-72 w-auto -scale-x-100 text-gold/30 md:block" strokeWidth={1.1} />
      <div className="container-x relative">
        <p className="font-display text-[7rem] font-semibold leading-none text-gold sm:text-[10rem]">404</p>
        <h1 className="font-display mt-4 text-4xl font-semibold text-navy">We couldn't find <em className="font-normal text-gold-600">that page</em></h1>
        <p className="mt-3 text-muted">It may have moved. Try our breads instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-navy px-6 py-3">Back to home</Link>
          <Link to="/products" className="btn-outline bg-transparent px-6 py-3">Our products</Link>
        </div>
      </div>
    </section>
  );
}
