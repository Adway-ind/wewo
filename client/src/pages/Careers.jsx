import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { pauseSmooth } from '../lib/smooth';
import { ArrowRight, Sparkles, MapPin, Users, Sprout, ShieldAlert, Briefcase, Clock, X, Send, PhoneCall, Handshake } from 'lucide-react';
import JobApplyForm from '../components/JobApplyForm';
import { PageHero, usePageTitle } from '../components/ui';
import { Reveal, WheatStalk } from '../components/Brand';

/*
 * Careers: the open jobs come first, each with its description. Tapping one opens a pop-up with the
 * full job details and a short application form for that job. Applications land in Admin › Careers.
 * Jobs come only from Admin › Careers; with none listed, people can still send a general application.
 */

const WHY = [
  { icon: MapPin, t: 'Work close to home', d: 'A local food brand made in Kattappana, Idukki.' },
  { icon: Users, t: 'A small, close team', d: 'You work alongside the people who started WEWO.' },
  { icon: Sprout, t: 'Grow with us', d: 'As WEWO reaches more homes and shops, new roles open up.' },
];
const STEPS = [
  { icon: Send, t: 'Apply in a minute', d: 'Name, phone and experience. A CV is optional.' },
  { icon: PhoneCall, t: 'We call you', d: 'If your profile fits, our team calls you back.' },
  { icon: Handshake, t: 'Meet us in Kattappana', d: 'Come and see where we make our breads.' },
];

function JobMeta({ job, dark = false }) {
  const chip = `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${dark ? 'bg-white/10 text-white/85' : 'bg-cream text-navy ring-1 ring-line'}`;
  return (
    <div className="flex flex-wrap gap-2">
      {job.employmentType && <span className={chip}><Clock className={`h-3.5 w-3.5 ${dark ? 'text-gold' : 'text-gold-600'}`} />{job.employmentType}</span>}
      {job.location && <span className={chip}><MapPin className={`h-3.5 w-3.5 ${dark ? 'text-gold' : 'text-gold-600'}`} />{job.location}</span>}
    </div>
  );
}

/** The job and its application form in a pop-up: a sheet from the bottom on phones, a centred card on larger screens. */
function ApplyDialog({ job, onClose }) {
  const scroller = useRef(null);
  const closeBtn = useRef(null);
  const general = !job;

  useEffect(() => {
    const opener = document.activeElement;
    pauseSmooth(true);
    closeBtn.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); pauseSmooth(false); opener?.focus?.(); };
  }, [onClose]);
  const onSent = useCallback(() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }), []);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-navy-900/70 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog" aria-modal="true" aria-labelledby="apply-title"
        className="relative flex max-h-[94vh] w-full animate-page-in flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:max-h-[90vh] sm:max-w-2xl sm:rounded-[2rem]"
      >
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-navy/80 text-white shadow-lg ring-1 ring-white/20 backdrop-blur transition hover:bg-gold hover:text-navy">
          <X className="h-5 w-5" />
        </button>
        <div ref={scroller} data-lenis-prevent="" className="overflow-y-auto overscroll-contain">
          <div className="grain grain-dark relative overflow-hidden bg-navy px-6 pb-7 pt-8 text-white sm:px-9">
            <WheatStalk className="pointer-events-none absolute -bottom-8 right-6 h-44 w-auto text-gold/15" strokeWidth={1.1} />
            <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-gold">{general ? 'General application' : 'Apply for this job'}</p>
            <h2 id="apply-title" className="font-display relative mt-3 pr-12 text-3xl font-semibold leading-tight sm:text-4xl">{general ? 'Send us your details' : job.title}</h2>
            {general ? (
              <p className="relative mt-3 max-w-md text-white/75">We keep your details and call you when a job that suits you opens up.</p>
            ) : (
              <>
                <div className="relative mt-4"><JobMeta job={job} dark /></div>
                {job.description && <p className="relative mt-5 whitespace-pre-line leading-relaxed text-white/80">{job.description}</p>}
              </>
            )}
          </div>
          <div className="px-6 py-7 sm:px-9">
            <JobApplyForm role={job?.title || ''} onSent={onSent} onClose={onClose} />
            <p className="mt-6 flex gap-2 rounded-2xl bg-cream p-4 text-xs leading-relaxed text-muted">
              <ShieldAlert className="h-4 w-4 shrink-0 text-gold-600" />
              WEWO never asks for money to apply for or get a job. If anyone does, please tell us.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Careers() {
  usePageTitle('Careers');
  const [openings, setOpenings] = useState(null);
  // undefined = closed, null = general application, object = that job
  const [applying, setApplying] = useState(undefined);
  useEffect(() => { api.get('/careers/openings').then(({ data }) => setOpenings(data.openings)).catch(() => setOpenings([])); }, []);
  const close = useCallback(() => setApplying(undefined), []);
  const count = openings?.length || 0;

  return (
    <>
      <PageHero kicker="Careers" image={{ src: '/brand/we-create-wonder.webp', alt: 'WE create WOnder', width: 1371, height: 519, className: 'mx-auto w-full max-w-[440px]' }} title={<>Work with <em className="font-normal text-gold-600">WEWO</em></>}>
        We make wheat breads in Kattappana for homes, shops and businesses across Idukki. See the jobs open now and apply in a minute.
      </PageHero>

      {/* ---------- Open jobs ---------- */}
      <section id="jobs" className="container-x py-16 lg:py-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="kicker">Open jobs</span>
            {/* Drawn only once the jobs have loaded: the heading animation splits its words once and won't pick up later changes. */}
            {openings === null ? <div className="mt-4 h-12 w-72 animate-pulse rounded-xl bg-off" /> : <h2 key={count ? 'open' : 'none'} className="h-section">{count ? <>Jobs open <em className="font-normal text-gold-600">now</em></> : <>No jobs open <em className="font-normal text-gold-600">right now</em></>}</h2>}
          </div>
          {count > 0 && <span className="rounded-full bg-gold-light px-4 py-2 text-sm font-bold text-navy">{count} {count === 1 ? 'job' : 'jobs'} open</span>}
        </Reveal>

        {openings === null ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="h-64 animate-pulse rounded-[1.75rem] bg-off" />)}</div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {openings.map((job, i) => (
              <Reveal key={job.id} delay={i * 80} className="h-full">
                <button
                  type="button"
                  onClick={() => setApplying(job)}
                  className="group flex h-full w-full flex-col rounded-[1.75rem] border border-line bg-white p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_30px_60px_-40px_rgba(11,40,71,.6)] sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy text-gold transition group-hover:bg-gold group-hover:text-navy"><Briefcase className="h-6 w-6" /></span>
                    <JobMeta job={job} />
                  </div>
                  <h3 className="font-display mt-6 text-3xl font-semibold leading-tight text-navy">{job.title}</h3>
                  {job.description
                    ? <p className="mt-3 line-clamp-4 whitespace-pre-line leading-relaxed text-muted">{job.description}</p>
                    : <p className="mt-3 text-muted">Tap to see the details and apply.</p>}
                  <span className="mt-auto block pt-6" />
                  <span className="flex items-center justify-between gap-3 border-t border-line pt-5">
                    <span className="hidden text-sm font-semibold text-muted sm:inline">Takes about a minute</span>
                    <span className="ml-auto inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-navy transition group-hover:bg-navy group-hover:text-white">
                      View &amp; apply <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}

            <Reveal delay={count * 80} className={`h-full ${count % 2 === 0 ? 'md:col-span-2' : ''}`}>
              <button
                type="button"
                onClick={() => setApplying(null)}
                className="group flex h-full w-full flex-col justify-center gap-5 rounded-[1.75rem] border-2 border-dashed border-gold/60 bg-cream p-6 text-left transition hover:border-gold hover:bg-gold-light/40 sm:flex-row sm:items-center sm:p-7"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gold-light text-navy"><Sparkles className="h-6 w-6" /></span>
                <span className="flex-1">
                  <span className="block text-xl font-extrabold text-navy">{count ? "Don't see a job for you?" : 'Send us your details'}</span>
                  <span className="mt-1 block text-muted">Send a general application. We'll call you when a job that suits you opens.</span>
                </span>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-navy px-5 py-2.5 text-sm font-bold text-navy transition group-hover:bg-navy group-hover:text-white">
                  Apply anyway <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </Reveal>
          </div>
        )}
      </section>

      {/* ---------- How hiring works ---------- */}
      <section className="container-x pb-16">
        <Reveal className="grain grain-dark relative overflow-hidden rounded-[2rem] bg-navy p-7 text-white sm:p-10">
          <WheatStalk className="pointer-events-none absolute -bottom-6 right-4 h-48 w-auto text-gold/15" strokeWidth={1.1} />
          <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-gold">How it works</p>
          <ol className="relative mt-6 grid gap-6 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="flex gap-4">
                <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold text-navy">
                  <Icon className="h-5 w-5" />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-extrabold text-navy">{i + 1}</span>
                </span>
                <span>
                  <span className="block font-bold">{t}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-white/65">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="relative mt-8 flex gap-2 border-t border-white/10 pt-5 text-xs leading-relaxed text-white/70">
            <ShieldAlert className="h-4 w-4 shrink-0 text-gold" />
            WEWO never asks for money to apply for or get a job. If anyone does, please tell us.
          </p>
        </Reveal>
      </section>

      {/* ---------- Why WEWO ---------- */}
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

      <section className="container-x pb-4 pt-20">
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

      {applying !== undefined && <ApplyDialog job={applying} onClose={close} />}
    </>
  );
}
