import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ART } from './ProductArt';
import { SealBadge, WheatStalk, GrainField } from './Brand';

const SLIDE_MS = 7000;

export const THEMES = {
  cream: {
    section: 'grain bg-cream text-navy', sub: 'text-muted', hl: 'text-gold-600', eyebrow: 'text-gold-600 before:bg-gold',
    primary: 'btn-navy', secondary: 'btn border border-navy/15 bg-white/60 text-navy hover:border-navy',
    wheat: 'text-gold/25', plate: 'bg-[radial-gradient(circle_at_35%_30%,#173a62_0,#0B2847_65%)]', ring: 'border-gold/40',
    dot: 'bg-navy/15', dotFill: 'bg-navy', arrow: 'border-navy/15 text-navy hover:bg-navy hover:text-white',
  },
  navy: {
    section: 'grain grain-dark bg-navy text-white', sub: 'text-white/70', hl: 'text-gold', eyebrow: 'text-gold before:bg-gold',
    primary: 'btn-gold', secondary: 'btn border border-white/25 text-white hover:border-gold hover:text-gold',
    wheat: 'text-gold/15', plate: 'bg-[radial-gradient(circle_at_35%_30%,#FAF7F0_0,#F2E6C9_70%)]', ring: 'border-gold/40',
    dot: 'bg-white/20', dotFill: 'bg-gold', arrow: 'border-white/20 text-white hover:bg-gold hover:text-navy',
  },
  gold: {
    section: 'bg-gold text-navy', sub: 'text-navy/75', hl: 'text-white', eyebrow: 'text-navy/80 before:bg-navy/60',
    primary: 'btn-navy', secondary: 'btn border border-navy/25 text-navy hover:bg-navy hover:text-white',
    wheat: 'text-navy/15', plate: 'bg-[radial-gradient(circle_at_35%_30%,#173a62_0,#0B2847_65%)]', ring: 'border-navy/30',
    dot: 'bg-navy/20', dotFill: 'bg-navy', arrow: 'border-navy/25 text-navy hover:bg-navy hover:text-gold',
  },
};

function BannerLink({ to, className, children }) {
  if (!to) return null;
  if (to.startsWith('/')) return <Link to={to} className={className}>{children}</Link>;
  const external = /^https?:/i.test(to);
  return <a href={to} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
}

/* The four breads floating around the WEWO seal: used when a slide has no photo. */
function BreadPlate({ t }) {
  const spots = [
    ['chapathi', 'left-[2%] top-[10%] w-[42%]', '0s'],
    ['poori', 'right-[0%] top-[4%] w-[40%]', '1.2s'],
    ['porotta', 'left-[6%] bottom-[6%] w-[40%]', '2.1s'],
    ['bhatura', 'right-[2%] bottom-[10%] w-[44%]', '.6s'],
  ];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      <div className={`absolute inset-[8%] rounded-full ${t.plate} shadow-[0_50px_90px_-45px_rgba(11,40,71,.75)]`} />
      <div className={`absolute inset-[3%] rounded-full border ${t.ring}`} />
      <div className={`absolute inset-[-2%] rounded-full border border-dashed ${t.ring} opacity-60 animate-spin-slow`} />
      {spots.map(([k, pos, delay]) => (
        <div key={k} className={`absolute ${pos} animate-float drop-shadow-[0_18px_22px_rgba(7,27,49,.35)]`} style={{ animationDelay: delay }}>{ART[k]}</div>
      ))}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream p-2 shadow-xl">
        <SealBadge className="h-24 w-24 sm:h-32 sm:w-32" />
      </div>
    </div>
  );
}

/** One banner slide. Also used by the admin editor as a live preview. */
export function BannerSlide({ banner, active = true, index = 0, total = 1, preview = false }) {
  const t = THEMES[banner.theme] || THEMES.cream;
  const Heading = index === 0 && !preview ? 'h1' : 'h2';
  const d = (ms) => ({ '--d': `${ms}ms` });
  return (
    <div className={`relative h-full min-h-[inherit] overflow-hidden ${t.section} ${active ? 'is-active' : ''}`}>
      <WheatStalk className={`pointer-events-none absolute -left-8 bottom-0 hidden h-80 w-auto lg:block ${t.wheat}`} strokeWidth={1} />
      <WheatStalk className={`pointer-events-none absolute right-[42%] -top-10 hidden h-56 w-auto rotate-180 lg:block ${t.wheat}`} strokeWidth={1} />
      <div className="container-x relative grid min-h-[inherit] items-center gap-12 pb-24 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
        <div className="relative z-10">
          {banner.eyebrow && (
            <p className={`slide-el inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] before:h-px before:w-8 before:content-[''] ${t.eyebrow}`} style={d(0)}>
              {total > 1 && <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>}{banner.eyebrow}
            </p>
          )}
          <Heading className="font-display mt-6 text-[2.9rem] font-semibold leading-[1] sm:text-6xl xl:text-[5.2rem]">
            <span className="slide-el block" style={d(90)}>{banner.title}</span>
            {banner.highlight && <em className={`slide-el block font-normal ${t.hl}`} style={d(180)}>{banner.highlight}</em>}
          </Heading>
          {banner.subtitle && <p className={`slide-el mt-7 max-w-lg text-lg leading-relaxed ${t.sub}`} style={d(270)}>{banner.subtitle}</p>}
          {(banner.ctaLabel || banner.cta2Label) && (
            <div className="slide-el mt-9 flex flex-wrap gap-3" style={d(360)}>
              {banner.ctaLabel && <BannerLink to={banner.ctaLink} className={`${t.primary} px-7 py-3.5 text-base`}>{banner.ctaLabel} <ArrowRight className="h-4 w-4" /></BannerLink>}
              {banner.cta2Label && <BannerLink to={banner.cta2Link} className={`${t.secondary} px-7 py-3.5 text-base`}>{banner.cta2Label}</BannerLink>}
            </div>
          )}
        </div>

        <div className="slide-visual relative mx-auto w-full max-w-lg lg:max-w-none">
          {banner.imageUrl ? (
            <>
              <div className="relative overflow-hidden rounded-[2rem] bg-navy shadow-[0_50px_100px_-45px_rgba(11,40,71,.7)]">
                <img src={banner.imageUrl} alt={banner.imageAlt || ''} className="slide-img aspect-[5/4] max-h-[560px] w-full object-cover object-[center_70%] lg:aspect-[4/5]" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/40 via-transparent to-transparent" />
              </div>
              <div className="absolute -left-4 -top-6 rounded-full bg-cream p-2 shadow-lg sm:-left-10"><SealBadge className="h-24 w-24 sm:h-32 sm:w-32" /></div>
            </>
          ) : <BreadPlate t={t} />}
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
  useEffect(() => { const f = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(f); }, []);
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

  return (
    <section
      className="relative isolate"
      data-scroll-out=""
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
      <div className="grid min-h-[620px] [&>*]:col-start-1 [&>*]:row-start-1">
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
            <BannerSlide banner={b} active={ready && i === index} index={i} total={total} />
          </div>
        ))}
      </div>
      <GrainField count={12} seed={3} className="left-[48%]! z-[15] text-gold-600" />

      {total > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-20">
          <div className="container-x flex items-center justify-between gap-6">
            <div className="pointer-events-auto flex flex-1 items-center gap-2.5" role="tablist" aria-label="Choose slide">
              {banners.map((b, i) => (
                <button
                  key={b.id ?? i}
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${i + 1}: ${b.title}`}
                  onClick={() => go(i)}
                  className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-500 ${i === index ? 'w-16' : 'w-8 hover:w-10'} ${t.dot}`}
                >
                  {i === index && (
                    <span
                      key={index}
                      className={`absolute inset-0 origin-left rounded-full ${t.dotFill}`}
                      style={autoplay
                        ? { animation: `slide-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
                        : undefined}
                      onAnimationEnd={autoplay ? () => go(index + 1) : undefined}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="pointer-events-auto flex gap-2">
              <button onClick={() => go(index - 1)} className={`grid h-11 w-11 place-items-center rounded-full border backdrop-blur transition ${t.arrow}`} aria-label="Previous slide"><ArrowLeft className="h-4 w-4" /></button>
              <button onClick={() => go(index + 1)} className={`grid h-11 w-11 place-items-center rounded-full border backdrop-blur transition ${t.arrow}`} aria-label="Next slide"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
