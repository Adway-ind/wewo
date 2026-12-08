import { Link, useParams } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, Factory, PackageCheck, Leaf, ArrowRight, ArrowUpRight, Store, Truck, Handshake, FileText, Clock } from 'lucide-react';
import { useSettings } from '../context/AppContext';
import EnquiryForm from '../components/EnquiryForm';
import { Notice, PageHero, usePageTitle } from '../components/ui';
import { Reveal, SealBadge, WheatStalk } from '../components/Brand';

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
      <PageHero kicker="About WEWO" title={<>Wheat Wonder Foods, <em className="font-normal text-gold-600">from Kattappana</em></>}>
        A reliable food production and supply brand, bringing quality food products to homes and businesses across Idukki.
      </PageHero>

      <section className="container-x grid items-center gap-14 py-20 lg:grid-cols-[1.1fr_auto]">
        <Reveal>
          <span className="kicker">Our story</span>
          <h2 className="h-section">Good raw materials, clean making, <em className="font-normal text-gold-600">great taste</em></h2>
          <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
            <p>WEWO (Wheat Wonder Foods) is a food production and supply brand from Kattappana, supplying quality food products across Idukki.</p>
            <p>At WEWO we bring together good-quality raw materials, clean manufacturing and great taste to make products people love and trust. Every product is made with care for freshness, consistency and customer satisfaction.</p>
          </div>
          <p className="mt-6 text-sm italic text-muted">Our full story, mission and team details will be added here soon.</p>
        </Reveal>
        <Reveal delay={150} className="mx-auto hidden lg:block"><SealBadge className="h-56 w-56" /></Reveal>
      </section>

      <section className="grain grain-dark relative overflow-hidden bg-navy py-20 text-white">
        <WheatStalk className="pointer-events-none absolute -right-8 -top-6 h-[420px] w-auto text-gold/10" strokeWidth={1} />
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

      <CtaBand />
    </>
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
    { icon: ShieldCheck, t: 'Licensing', d: 'FSSAI registration and labelling details will be published here once verified.' },
  ];
  return (
    <>
      <PageHero kicker="Quality & Production" title={<>How WEWO <em className="font-normal text-gold-600">makes your food</em></>}>
        Only verified information is shown here. Production photos, certifications and process details will be added as WEWO confirms them.
      </PageHero>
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

export function Contact() {
  usePageTitle('Contact Us');
  const b = useSettings()?.business;
  const items = b ? [
    { icon: Phone, l: 'Call us', v: b.phone, href: `tel:+91${b.phone.replace(/\D/g, '').slice(-10)}` },
    { icon: Mail, l: 'Email', v: b.email, href: `mailto:${b.email}` },
    { icon: MapPin, l: 'Visit', v: b.address },
    { icon: Clock, l: 'Working hours', v: b.hours },
  ].filter((i) => i.v) : [];
  return (
    <>
      <PageHero kicker="Contact" title={<>Talk to <em className="font-normal text-gold-600">WEWO</em></>}>Questions about our products, supply for your business or becoming a distributor? Send us a message or call.</PageHero>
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
          <span className="kicker">Send a message</span>
          <h2 className="font-display mb-8 mt-4 text-3xl font-semibold text-navy">How can we help?</h2>
          <EnquiryForm
            payload={{ type: 'contact' }} submitLabel="Send message" done="We have your message and will reply soon."
            fields={[
              { k: 'name', label: 'Name *', required: true },
              { k: 'phone', label: 'Phone', type: 'tel', max: 20 },
              { k: 'email', label: 'Email', type: 'email' },
              { k: 'subject', label: 'Subject', max: 200 },
              { k: 'location', label: 'Town / area', max: 160, wide: true },
              { k: 'message', label: 'Message *', required: true, textarea: true, wide: true },
            ]}
          />
        </Reveal>
      </section>
    </>
  );
}

export function Distributor() {
  usePageTitle('Become a Distributor');
  const steps = [
    { icon: FileText, t: 'Apply', d: 'Tell us about your business and the area you cover.' },
    { icon: Handshake, t: 'We talk', d: 'Our team calls to discuss supply, territory and terms.' },
    { icon: Truck, t: 'Start supplying', d: 'Get regular WEWO stock for the shops you serve.' },
  ];
  return (
    <>
      <PageHero kicker="Become a Distributor" title={<>Grow with WEWO <em className="font-normal text-gold-600">in your area</em></>}>
        Tell us about your business and where you operate. Our team will contact you to discuss supply, territory and terms.
      </PageHero>
      <section className="container-x py-20">
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, t, d }, i) => (
            <Reveal as="li" key={t} delay={i * 100} className="relative flex gap-5 rounded-[1.5rem] border border-line bg-cream p-6">
              <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-navy text-gold">
                <Icon className="h-6 w-6" />
                <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gold text-[11px] font-extrabold text-navy">{i + 1}</span>
              </span>
              <div><h2 className="font-display text-xl font-semibold text-navy">{t}</h2><p className="mt-1 text-sm leading-relaxed text-muted">{d}</p></div>
            </Reveal>
          ))}
        </ol>
        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_360px]">
          <Reveal>
            <span className="kicker">Application</span>
            <h2 className="font-display mb-8 mt-4 text-3xl font-semibold text-navy">Tell us about your business</h2>
            <EnquiryForm
              payload={{ type: 'distributor' }} submitLabel="Send application" done="Our team will review your details and contact you."
              fields={[
                { k: 'name', label: 'Your name *', required: true },
                { k: 'businessName', label: 'Business name *', required: true },
                { k: 'phone', label: 'Phone *', type: 'tel', required: true, max: 20 },
                { k: 'email', label: 'Email', type: 'email' },
                { k: 'location', label: 'Area / town you cover *', required: true, wide: true },
                { k: 'message', label: 'About your business (vehicles, outlets served, current brands) *', required: true, textarea: true, wide: true },
              ]}
            />
          </Reveal>
          <Reveal delay={150} as="aside" className="grain grain-dark relative h-fit overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white lg:mt-[5.5rem]">
            <Store className="h-8 w-8 text-gold" />
            <h2 className="font-display mt-5 text-2xl font-semibold">Buying for your <em className="font-normal text-gold">own business?</em></h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">If you only need regular supply for your own shop, hotel or bakery, send a wholesale enquiry instead.</p>
            <Link to="/wholesale" className="btn-gold mt-6">Wholesale enquiry <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'When you send an enquiry we collect the details you give us, such as your name, phone number, email, business name and location, so we can reply to you.',
      'We use these details only to answer your enquiry and, if you ask, to arrange supply. We do not sell or share them with anyone for marketing.',
      'Enquiries are stored securely and can be seen only by authorised WEWO staff.',
      'You can ask us to update or delete your details at any time by contacting us.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    body: [
      'This website shows information about WEWO Foods and our products. It does not take orders or payments online.',
      'Sending an enquiry does not create an order or a contract. Supply, rates and delivery are agreed directly with our team.',
      'Product images are for illustration. Pack sizes, weights and ingredients are as printed on the product label.',
      'The WEWO name, logo and the content of this website belong to WEWO Foods and may not be reused without permission.',
    ],
  },
};

const POLICY_LINKS = [['privacy', 'Privacy Policy'], ['terms', 'Terms of Use']];

export function Policy() {
  const { key } = useParams();
  const p = POLICIES[key] || POLICIES.terms;
  const active = POLICIES[key] ? key : 'terms';
  usePageTitle(p.title);
  return (
    <>
      <PageHero kicker="Policies" title={p.title} />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[260px_1fr]">
        <nav className="h-fit lg:sticky lg:top-24" aria-label="Policies">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {POLICY_LINKS.map(([k, l]) => (
              <li key={k}>
                <Link to={`/policies/${k}`} className={`block rounded-full px-4 py-2 text-sm font-semibold transition lg:rounded-xl ${active === k ? 'bg-navy text-white' : 'text-slate-navy hover:bg-cream'}`}>{l}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl">
          <Notice className="mb-10">Draft for WEWO to review before the website goes live.</Notice>
          <ol className="space-y-6">
            {p.body.map((t, i) => (
              <li key={t} className="grid grid-cols-[auto_1fr] gap-5 border-b border-line pb-6 last:border-0">
                <span className="font-display text-2xl font-semibold text-gold">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-lg leading-relaxed text-muted">{t}</p>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </>
  );
}

export function NotFound() {
  usePageTitle('Page not found');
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
