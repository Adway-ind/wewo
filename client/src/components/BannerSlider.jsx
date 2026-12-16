import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ART } from './ProductArt';
import { SealBadge, WheatEar } from './Brand';
import { whenLoaded } from '../lib/loader';

const SLIDE_MS = 7000;

export const THEMES = {
  cream: {
    section: 'bg-white text-navy', glow: 'bg-[radial-gradient(circle,#F6E9C8_0%,#FBF4E4_45%,rgba(255,255,255,0)_70%)]',
    light: 'text-gold-600', head: 'text-navy', sub: 'text-muted', eyebrow: 'text-gold-600',
    primary: 'btn-gold shadow-[0_18px_34px_-14px_rgba(209,169,80,.95)]', secondary: 'text-navy hover:text-gold-600',
    line: 'bg-navy/10', lineFill: 'bg-gold', count: 'text-navy', ring: 'border-gold/40',
    grain: 'text-gold', dot: 'bg-navy', leaf: 'text-[#3f8f3a]', spice: 'bg-[#d4502a]',
    card: 'border-line bg-white/85 text-navy', cardSub: 'text-muted', arrow: 'border-navy/15 bg-white/70 text-navy hover:bg-navy hover:text-white',
  },
  navy: {
    section: 'grain grain-dark bg-navy text-white', glow: 'bg-[radial-gradient(circle,#1d4673_0%,#123459_45%,rgba(11,40,71,0)_70%)]',
    light: 'text-gold', head: 'text-white', sub: 'text-white/70', eyebrow: 'text-gold',
    primary: 'btn-gold shadow-[0_18px_34px_-14px_rgba(209,169,80,.8)]', secondary: 'text-white hover:text-gold',
    line: 'bg-white/15', lineFill: 'bg-gold', count: 'text-white', ring: 'border-gold/30',
    grain: 'text-gold', dot: 'bg-white/80', leaf: 'text-[#7fc46f]', spice: 'bg-[#e8693f]',
    card: 'border-white/10 bg-white/5 text-white', cardSub: 'text-white/60', arrow: 'border-white/20 text-white hover:bg-gold hover:text-navy',
  },
  gold: {
    section: 'bg-gold text-navy', glow: 'bg-[radial-gradient(circle,#F7EBCB_0%,#E7CB86_45%,rgba(209,169,80,0)_70%)]',
    light: 'text-white', head: 'text-navy', sub: 'text-navy/75', eyebrow: 'text-navy/70',
    primary: 'btn-navy shadow-[0_18px_34px_-14px_rgba(11,40,71,.8)]', secondary: 'text-navy hover:text-white',
    line: 'bg-navy/15', lineFill: 'bg-navy', count: 'text-navy', ring: 'border-navy/25',
    grain: 'text-navy/70', dot: 'bg-navy', leaf: 'text-[#2f6e2b]', spice: 'bg-[#b8401c]',
    card: 'border-navy/10 bg-white/35 text-navy', cardSub: 'text-navy/70', arrow: 'border-navy/25 text-navy hover:bg-navy hover:text-gold',
  },
};

function BannerLink({ to, className, children }) {
  if (!to) return null;
  if (to.startsWith('/')) return <Link to={to} className={className}>{children}</Link>;
  const external = /^https?:/i.test(to);
  return <a href={to} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
}

/* Transparent PNG/WebP cut-outs sit on the plate circle as they are; ordinary photos are shown as a round photo. */
const isCutout = (url) => /\.(png|webp)(\?|$)/i.test(url || '');

/* A ring of wheat grains, herb leaves and spice dots around the plate. They gather in when the slide opens, then drift. */
const RING = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.09;
  const radius = 46 + ((i * 7) % 5);
  const kind = ['grain', 'dot', 'leaf', 'grain', 'spice', 'dot'][i % 6];
  return { x: 50 + Math.cos(angle) * radius, y: 50 + Math.sin(angle) * radius, kind, ear: (i * 5) % 14, rot: (i * 47) % 360, size: 0.75 + ((i * 5) % 4) * 0.15, delay: i * 35 };
});

function Particle({ p, t }) {
  const s = p.size;
  let body;
  if (p.kind === 'grain') body = <span className={`block ${t.grain}`} style={{ height: 40 * s }}><WheatEar ear={p.ear} animate={false} className="h-full w-auto" /></span>;
  else if (p.kind === 'leaf') {
    body = (
      <svg viewBox="0 0 24 24" className={t.leaf} style={{ width: 18 * s, height: 18 * s }} aria-hidden="true">
        <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="currentColor" opacity=".85" />
        <path d="M5 19 17 7" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
      </svg>
    );
  } else {
    const px = (p.kind === 'spice' ? 9 : 6) * s;
    body = <span className={`block rounded-full ${p.kind === 'spice' ? t.spice : t.dot}`} style={{ width: px, height: px }} />;
  }
  return (
    <span className="slide-orbit absolute" style={{ '--x': `${p.x}%`, '--y': `${p.y}%`, '--d': `${300 + p.delay}ms` }}>
      <span className="block -translate-x-1/2 -translate-y-1/2">
        <span className="block animate-float" style={{ rotate: `${p.rot}deg`, animationDelay: `${(p.delay * 9) % 3000}ms` }}>{body}</span>
      </span>
    </span>
  );
}

/* The four breads floating around the WEWO seal: used when a slide has no picture. */
function BreadPlate() {
  const spots = [
    ['chapathi', 'left-[4%] top-[12%] w-[40%]', '0s'],
    ['poori', 'right-[2%] top-[6%] w-[38%]', '1.2s'],
    ['porotta', 'left-[8%] bottom-[8%] w-[38%]', '2.1s'],
    ['bhatura', 'right-[4%] bottom-[12%] w-[42%]', '.6s'],
  ];
  return (
    <>
      {spots.map(([k, pos, delay]) => (
        <div key={k} className={`absolute ${pos} animate-float drop-shadow-[0_18px_22px_rgba(7,27,49,.35)]`} style={{ animationDelay: delay }}>{ART[k]}</div>
      ))}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream p-2 shadow-xl"><SealBadge className="h-24 w-24 sm:h-32 sm:w-32" /></div>
    </>
  );
}

/* Slide counter: 01 ——— 04, the line fills while the slide is showing. */
function Counter({ index, total, t, progress }) {
  const n = (v) => String(v).padStart(2, '0');
  return (
    <div className={`flex items-center gap-4 text-lg font-bold tabular-nums ${t.count}`} aria-hidden="true">
      <span>{n(index + 1)}</span>
      <span className={`relative h-[3px] w-24 overflow-hidden rounded-full ${t.line}`}>{progress}</span>
      <span className="opacity-50">{n(total)}</span>
    </div>
  );
}

/** One banner slide. Also used by the admin editor as a live preview. */
export function BannerSlide({ banner, active = true, index = 0, total = 1, preview = false, progress = null }) {
  const t = THEMES[banner.theme] || THEMES.cream;
  const Heading = index === 0 && !preview ? 'h1' : 'h2';
  const d = (ms) => ({ '--d': `${ms}ms` });
  const visual = useRef(null);
  const cutout = isCutout(banner.imageUrl);

  // The plate leans a little toward the mouse pointer.
  const onMove = (e) => {
    const el = visual.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => { visual.current?.style.setProperty('--mx', 0); visual.current?.style.setProperty('--my', 0); };

  return (
    <div className={`relative h-full min-h-[inherit] overflow-hidden ${t.section} ${active ? 'is-active' : ''}`}>
      <div className="container-x relative grid min-h-[inherit] items-center gap-8 pb-28 pt-10 lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:pb-32 lg:pt-12">
        <div className="relative z-10 max-w-xl">
          {banner.eyebrow && (
            <p className={`slide-el text-xs font-bold uppercase tracking-[0.22em] ${t.eyebrow}`} style={d(0)}>{banner.eyebrow}</p>
          )}
          <Heading className="mt-4">
            <span className={`slide-el block text-3xl font-light leading-tight sm:text-4xl xl:text-[2.75rem] ${t.light}`} style={d(80)}>{banner.title}</span>
            {banner.highlight && <span className={`slide-el mt-1 block text-[2.4rem] font-extrabold leading-[1.04] tracking-tight sm:text-5xl xl:text-[3.6rem] ${t.head}`} style={d(170)}>{banner.highlight}</span>}
          </Heading>
          {banner.subtitle && <p className={`slide-el mt-6 max-w-md text-base leading-relaxed sm:text-lg ${t.sub}`} style={d(260)}>{banner.subtitle}</p>}
          {(banner.ctaLabel || banner.cta2Label) && (
            <div className="slide-el mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={d(350)}>
              {banner.ctaLabel && <BannerLink to={banner.ctaLink} className={`${t.primary} px-9 py-4 text-base`}>{banner.ctaLabel} <ArrowRight className="h-4 w-4" /></BannerLink>}
              {banner.cta2Label && (
                <BannerLink to={banner.cta2Link} className={`group inline-flex items-center gap-2 text-base font-bold transition ${t.secondary}`}>
                  <span className="border-b-2 border-current/30 pb-0.5 transition group-hover:border-current">{banner.cta2Label}</span>
                </BannerLink>
              )}
            </div>
          )}
          {total > 1 && <div className="slide-el mt-12" style={d(440)}><Counter index={index} total={total} t={t} progress={progress} /></div>}
        </div>

        <div ref={visual} onPointerMove={onMove} onPointerLeave={onLeave} className="slide-visual relative mx-auto hidden aspect-square w-full lg:block max-w-[420px] sm:max-w-[520px] lg:max-w-[600px]">
          <div className={`absolute inset-[2%] rounded-full ${t.glow}`} />
          <div className={`absolute inset-[13%] rounded-full border border-dashed ${t.ring} animate-spin-slow`} />
          <div className="slide-ring absolute inset-0 [transform:translate(calc(var(--mx,0)*-16px),calc(var(--my,0)*-16px))] transition-transform duration-500 ease-out">
            {RING.map((p, i) => <Particle key={i} p={p} t={t} />)}
          </div>
          <div className="absolute inset-[11%] [transform:translate(calc(var(--mx,0)*14px),calc(var(--my,0)*14px))] transition-transform duration-300 ease-out">
            {banner.imageUrl ? (
              cutout ? (
                <img src={banner.imageUrl} alt={banner.imageAlt || ''} className="slide-plate h-full w-full object-contain drop-shadow-[0_40px_40px_rgba(11,40,71,.28)]" />
              ) : (
                <div className="slide-plate h-full w-full overflow-hidden rounded-full shadow-[0_40px_70px_-30px_rgba(11,40,71,.6)] ring-8 ring-white/70">
                  <img src={banner.imageUrl} alt={banner.imageAlt || ''} className="h-full w-full object-cover object-[center_70%]" />
                </div>
              )
            ) : <BreadPlate />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Auto-playing banner slider for the top of the home page. */
export default function BannerSlider({ banners }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const touchX = useRef(null);
  // Start one frame after mount so the first slide animates in too.
  const [ready, setReady] = useState(false);
  useEffect(() => { // starts once the loading screen lifts; a timer, since rAF can stall in background tabs
    let t; let live = true;
    whenLoaded.then(() => { if (live) t = setTimeout(() => setReady(true), 40); });
    return () => { live = false; clearTimeout(t); };
  }, []);
  const total = banners.length;
  const go = useCallback((i) => setIndex(((i % total) + total) % total), [total]);
  const autoplay = total > 1 && !reduced;

  // Pause while the tab is hidden.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const t = THEMES[banners[index]?.theme] || THEMES.cream;
  const progress = (
    <span
      key={index}
      className={`absolute inset-0 origin-left rounded-full ${t.lineFill}`}
      style={autoplay
        ? { animation: `slide-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
        : { transform: `scaleX(${(index + 1) / total})` }}
      onAnimationEnd={autoplay ? () => go(index + 1) : undefined}
    />
  );

  return (
    <section
      className="relative isolate"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* All slides share one grid cell, so the section is as tall as the tallest slide. */}
      <div className="grid min-h-[480px] sm:min-h-[520px] lg:min-h-[640px] [&>*]:col-start-1 [&>*]:row-start-1">
        {banners.map((b, i) => (
          <div
            key={b.id ?? i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className={`min-h-[inherit] transition-opacity duration-700 ${i === index ? 'z-10 opacity-100' : 'z-0 opacity-0'}`}
          >
            <BannerSlide banner={b} active={ready && i === index} index={i} total={total} progress={i === index ? progress : null} />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20">
        <div className="container-x flex items-end justify-between gap-6">
          <Link to="/products" className={`pointer-events-auto hidden items-center gap-4 rounded-full border py-2 pl-2 pr-6 backdrop-blur transition hover:-translate-y-0.5 md:flex ${t.card}`}>
            <span className="rounded-full bg-cream p-1 shadow"><SealBadge className="h-14 w-14" /></span>
            <span>
              <span className="block text-sm font-bold">Made in Kattappana</span>
              <span className={`flex items-center gap-1.5 text-xs ${t.cardSub}`}>Fresh from our own kitchen · <b className="font-bold">See our breads</b> <ArrowRight className="h-3.5 w-3.5" /></span>
            </span>
          </Link>
          {total > 1 && (
            <div className="pointer-events-auto flex items-center gap-2 md:ml-auto" role="group" aria-label="Slides">
              {banners.map((b, i) => (
                <button key={b.id ?? i} onClick={() => go(i)} aria-label={`Slide ${i + 1}: ${b.highlight || b.title}`} aria-current={i === index}
                  className={`hidden h-[3px] rounded-full transition-all duration-500 md:block ${i === index ? `w-10 ${t.lineFill}` : `w-5 ${t.line} hover:w-7`}`} />
              ))}
              <button onClick={() => go(index - 1)} className={`grid h-11 w-11 place-items-center md:ml-3  rounded-full border backdrop-blur transition ${t.arrow}`} aria-label="Previous slide"><ArrowLeft className="h-4 w-4" /></button>
              <button onClick={() => go(index + 1)} className={`grid h-11 w-11 place-items-center rounded-full border backdrop-blur transition ${t.arrow}`} aria-label="Next slide"><ArrowRight className="h-4 w-4" /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
