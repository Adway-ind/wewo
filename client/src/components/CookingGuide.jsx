import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChefHat, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Reveal } from './Brand';

const LANGS = [
  { code: 'en', tab: 'English', title: 'Step by step', step: 'Step', of: 'of', next: 'Next', back: 'Back', upNext: 'Up next', done: 'Ready to serve!', again: 'Start again', all: 'All steps' },
  { code: 'hi', tab: 'हिन्दी', title: 'बनाने की विधि', step: 'चरण', of: 'में से', next: 'आगे', back: 'पीछे', upNext: 'अगला चरण', done: 'परोसने के लिए तैयार!', again: 'फिर से शुरू करें', all: 'सभी चरण' },
  { code: 'ml', tab: 'മലയാളം', title: 'തയ്യാറാക്കുന്ന വിധം', step: 'ഘട്ടം', of: '/', next: 'അടുത്തത്', back: 'പിന്നോട്ട്', upNext: 'അടുത്ത ഘട്ടം', done: 'വിളമ്പാൻ തയ്യാർ!', again: 'വീണ്ടും തുടങ്ങുക', all: 'എല്ലാ ഘട്ടങ്ങളും' },
];
const two = (n) => String(n).padStart(2, '0');
const LANG_KEY = 'wewo:cook-lang';

/**
 * The YouTube video loads only when tapped (just a thumbnail until then), from youtube-nocookie.com,
 * so the product page stays fast and YouTube sets no cookies for visitors who don't play it.
 */
function CookingVideo({ id, title }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-navy shadow-[0_40px_80px_-50px_rgba(11,40,71,.6)]">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play video: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
          <span className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-navy shadow-xl ring-8 ring-white/25 transition group-hover:scale-110">
            <Play className="ml-1 h-9 w-9 fill-current" />
          </span>
          <span className="absolute bottom-4 left-5 right-5 text-left text-sm font-bold text-white">▶ Watch: {title}</span>
        </button>
      )}
    </div>
  );
}

/**
 * One step at a time, like a recipe card you follow at the stove: a big step, a progress track you can tap,
 * Back / Next (also arrow keys and swipe) and a peek at what comes next.
 */
function StepCard({ steps, lang }) {
  const [at, setI] = useState(0);
  const touch = useRef(null);
  const total = steps.length;
  const i = Math.min(at, total - 1); // switching language keeps your place (if that language has as many steps)
  const last = i === total - 1;
  const latin = lang.code === 'en'; // letter-spacing breaks Hindi and Malayalam letters apart
  const go = (n) => setI(Math.max(0, Math.min(total - 1, n)));
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  };

  return (
    <div lang={lang.code} role="tabpanel" className="mt-6">
      <div
        tabIndex={0}
        onKeyDown={onKey}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={onTouchEnd}
        aria-roledescription="carousel"
        aria-label={lang.title}
        className="grain relative overflow-hidden rounded-[2rem] bg-navy p-6 text-white shadow-[0_40px_80px_-40px_rgba(11,40,71,.7)] outline-none sm:p-9"
      >
        <span aria-hidden="true" key={`n${i}`} className="font-display pointer-events-none absolute -right-4 -top-10 animate-page-in select-none text-[11rem] font-semibold leading-none text-white/[.06] sm:text-[14rem]">{two(i + 1)}</span>

        <div className="relative flex items-center justify-between gap-4">
          <p className={`font-bold text-gold ${latin ? 'text-xs uppercase tracking-[0.2em]' : 'text-sm'}`}>{lang.title}</p>
          <p className="text-sm font-semibold text-white/70" aria-live="polite">
            {lang.step} <span className="font-display text-2xl font-semibold text-white">{two(i + 1)}</span> {lang.of} {two(total)}
          </p>
        </div>

        <div className="relative mt-4 flex gap-1.5" role="tablist" aria-label={lang.all}>
          {steps.map((_, n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`${lang.step} ${n + 1}`}
              onClick={() => go(n)}
              className="group h-6 flex-1 py-2.5"
            >
              <span className={`block h-1 rounded-full transition-all duration-500 ${n <= i ? 'bg-gold' : 'bg-white/20 group-hover:bg-white/40'} ${n === i ? 'h-1.5 -translate-y-px' : ''}`} />
            </button>
          ))}
        </div>

        <div key={i} className="relative mt-6 min-h-40 animate-page-in sm:min-h-44">
          {last && <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold"><Sparkles className="h-3.5 w-3.5" /> {lang.done}</p>}
          <p className="text-2xl font-semibold leading-snug sm:text-[1.7rem]">{steps[i]}</p>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-bold transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30">
            <ArrowLeft className="h-4 w-4" /> {lang.back}
          </button>
          {last ? (
            <button type="button" onClick={() => go(0)} className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-navy transition hover:bg-gold-light">
              <RotateCcw className="h-4 w-4" /> {lang.again}
            </button>
          ) : (
            <button type="button" onClick={() => go(i + 1)} className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-bold text-navy shadow-lg transition hover:brightness-105">
              {lang.next} <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {!last && (
        <button type="button" onClick={() => go(i + 1)} key={`u${i}`} className="mt-4 flex w-full animate-page-in items-center gap-4 rounded-2xl border border-dashed border-gold/60 bg-cream px-5 py-4 text-left transition hover:border-gold hover:bg-gold-light/50">
          <span className="font-display text-2xl font-semibold text-gold-600">{two(i + 2)}</span>
          <span className="min-w-0 flex-1">
            <span className={`block font-bold text-muted ${latin ? 'text-[11px] uppercase tracking-[0.18em]' : 'text-xs'}`}>{lang.upNext}</span>
            <span className="mt-0.5 block truncate text-sm font-semibold text-navy">{steps[i + 1]}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-gold-600" />
        </button>
      )}
    </div>
  );
}

export default function CookingGuide({ product }) {
  const steps = product.cookingSteps || {};
  const langs = LANGS.filter((l) => steps[l.code]?.length);
  const [picked, setPicked] = useState(() => {
    try { return localStorage.getItem(LANG_KEY); } catch { return null; }
  });
  const lang = langs.find((l) => l.code === picked) || langs[0];
  const video = product.youtubeId;
  if (!video && !lang) return null;

  const choose = (code) => {
    setPicked(code);
    try { localStorage.setItem(LANG_KEY, code); } catch { /* private mode */ }
  };
  const videoTitle = `How to cook WEWO ${product.name}`;

  return (
    <section id="how-to-cook" className="container-x border-t border-line pt-16">
      <Reveal>
        <span className="kicker"><ChefHat className="h-4 w-4" /> In your kitchen</span>
        <h2 className="font-display mt-4 text-4xl font-semibold text-navy">How to cook <em className="font-normal text-gold-600">{product.name}</em></h2>
      </Reveal>

      <div className={`mt-10 grid gap-10 ${video && lang ? 'lg:grid-cols-[1.15fr_1fr] lg:gap-14' : ''}`}>
        {video && (
          <Reveal className={lang ? 'lg:sticky lg:top-24 lg:self-start' : 'mx-auto w-full max-w-4xl'}>
            <CookingVideo id={video} title={videoTitle} />
          </Reveal>
        )}

        {lang && (
          <Reveal delay={100}>
            {langs.length > 1 && (
              <div role="tablist" aria-label="Language" className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-cream p-1">
                {langs.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="tab"
                    lang={l.code}
                    aria-selected={l.code === lang.code}
                    onClick={() => choose(l.code)}
                    className={`rounded-full px-5 py-2 text-sm font-bold transition ${l.code === lang.code ? 'bg-navy text-white shadow' : 'text-navy hover:bg-white'}`}
                  >
                    {l.tab}
                  </button>
                ))}
              </div>
            )}
            <StepCard key={product.id} steps={steps[lang.code]} lang={lang} />
          </Reveal>
        )}
      </div>
    </section>
  );
}
