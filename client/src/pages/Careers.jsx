import { Link } from 'react-router-dom';
import { ArrowRight, Factory, PackageCheck, Truck, Handshake, Calculator, Sparkles, MapPin, Users, Sprout, ShieldAlert } from 'lucide-react';
import EnquiryForm from '../components/EnquiryForm';
import { PageHero, usePageTitle } from '../components/ui';
import { Reveal, WheatStalk } from '../components/Brand';

/*
 * Careers: who WEWO looks for and one application form. Applications land in Admin › Enquiries as "Careers".
 * No openings are listed here on purpose: when WEWO has a specific role, add it to ROLES below.
 */

const AREAS = [
  { icon: Factory, t: 'Production & kitchen', d: 'Making Chapathi, Poori, Porotta and Bhatura, batch after batch.' },
  { icon: PackageCheck, t: 'Packing', d: 'Packing and labelling so every pack leaves fresh and sealed.' },
  { icon: Truck, t: 'Delivery & drivers', d: 'Getting our breads to shops, hotels and canteens on time.' },
  { icon: Handshake, t: 'Sales & distribution', d: 'Working with shops and distributors across Idukki.' },
  { icon: Calculator, t: 'Office & accounts', d: 'Orders, billing and keeping the day running smoothly.' },
];

/** Specific open roles. Empty means "no listed openings": the page then invites people to send their details anyway. */
const ROLES = [];

const WHY = [
  { icon: MapPin, t: 'Work close to home', d: 'A local food brand made in Kattappana, Idukki.' },
  { icon: Users, t: 'A small, close team', d: 'You work alongside the people who started WEWO.' },
  { icon: Sprout, t: 'Grow with us', d: 'As WEWO reaches more homes and shops, new roles open up.' },
];

const FIELDS = [
  { k: 'name', label: 'Your name *', required: true },
  { k: 'phone', label: 'Phone *', type: 'tel', required: true, max: 20 },
  { k: 'email', label: 'Email', type: 'email' },
  { k: 'location', label: 'Town / area you live in *', required: true, max: 160 },
  { k: 'subject', label: 'Work you are interested in', wide: true, options: [...AREAS.map((a) => [a.t, a.t]), ['Any role', 'Any role']] },
  { k: 'message', label: 'About you *', required: true, textarea: true, wide: true, placeholder: 'Your experience, the work you have done before, when you can start, and any questions you have.' },
];

export default function Careers() {
  usePageTitle('Careers');
  return (
    <>
      <PageHero kicker="Careers" title={<>Work with <em className="font-normal text-gold-600">WEWO</em></>}>
        We make wheat breads in Kattappana for homes, shops and businesses across Idukki. If you'd like to be part of that, tell us about yourself.
      </PageHero>

      <section className="container-x py-20">
        <Reveal className="max-w-2xl">
          <span className="kicker">Where you could fit in</span>
          <h2 className="h-section">The work <em className="font-normal text-gold-600">behind every pack</em></h2>
          <p className="mt-4 text-lg text-muted">These are the kinds of work it takes to run WEWO. Pick the one that suits you when you apply.</p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {AREAS.map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 80} className="card p-6">
              <Icon className="h-7 w-7 text-gold-600" />
              <h3 className="mt-4 font-extrabold text-navy">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="grain relative overflow-hidden border-y border-line bg-off py-20">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="kicker justify-center">Why WEWO</span>
            <h2 className="h-section">A local brand, <em className="font-normal text-gold-600">growing</em></h2>
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-3">
            {WHY.map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 90} className="flex gap-4">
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

      <section id="apply" className="container-x grid gap-10 py-20 lg:grid-cols-[380px_1fr]">
        <Reveal className="grain grain-dark relative h-fit overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white">
          <WheatStalk className="pointer-events-none absolute -bottom-6 -right-4 h-56 w-auto text-gold/15" strokeWidth={1.1} />
          <p className="kicker text-gold">Open roles</p>
          {ROLES.length ? (
            <ul className="relative mt-6 space-y-3">
              {ROLES.map((r) => (
                <li key={r.t} className="rounded-2xl border border-white/10 p-4">
                  <p className="font-bold">{r.t}</p>
                  {r.d && <p className="mt-1 text-sm text-white/70">{r.d}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <h2 className="font-display mt-4 text-3xl font-semibold">No openings <em className="font-normal text-gold">listed right now</em></h2>
              <p className="relative mt-4 text-sm leading-relaxed text-white/75">Send your details anyway. We keep them and call you when a role that suits you opens up.</p>
            </>
          )}
          <ol className="relative mt-8 space-y-3 text-sm">
            {['Send the form with your details', 'We call you if there is a role that fits', 'Meet us in Kattappana'].map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-xs font-extrabold text-navy">{i + 1}</span>
                <span className="pt-1 text-white/85">{s}</span>
              </li>
            ))}
          </ol>
          <p className="relative mt-8 flex gap-2 rounded-2xl border border-gold/40 bg-white/5 p-4 text-xs leading-relaxed text-white/75">
            <ShieldAlert className="h-4 w-4 shrink-0 text-gold" />
            WEWO never asks for money to apply for or get a job. If anyone does, please tell us.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="font-display text-3xl font-semibold text-navy">Apply to <em className="font-normal text-gold-600">join us</em></h2>
          <p className="mt-2 text-muted">Takes a minute. We'll ask for anything else when we call.</p>
          <div className="mt-6">
            <EnquiryForm
              fields={FIELDS}
              payload={{ type: 'career' }}
              submitLabel="Send application"
              done="We have your details. If there's a role that fits, our team will call you."
            />
          </div>
        </Reveal>
      </section>

      <section className="container-x pb-4">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-gold px-8 py-12 text-navy sm:px-14">
          <WheatStalk className="pointer-events-none absolute -bottom-10 right-10 h-64 w-auto text-navy/15" strokeWidth={1.2} />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_auto]">
            <div>
              <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Get to know <em className="font-normal">WEWO</em></h2>
              <p className="mt-3 max-w-xl text-navy/75">See who we are and how we make our breads before you apply.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/about" className="btn-navy px-7 py-3.5">About WEWO <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/quality" className="btn border border-navy/25 px-7 py-3.5 text-navy hover:bg-navy hover:text-white"><Sparkles className="h-4 w-4" /> Our quality</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
