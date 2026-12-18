import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { startSmooth, stopSmooth } from '../lib/smooth';
import { whenLoaded } from '../lib/loader';

/*
 * Scroll animations for the public website (GSAP + ScrollTrigger).
 * Pages only mark elements; this file animates them, including content that loads later:
 *   data-reveal="up|img" (+ data-delay, seconds)  fade/lift in, or unmask an image card   (see <Reveal>)
 *   h1 / .h-section / [data-split]                 heading words rise out of a mask
 *   svg[data-wheat]                                 wheat ear grows up from its stem, drifts, and sways with scroll speed like wind
 *   [data-grain] (see <GrainField>)                 wheat grains float at different depths; fast scrolling makes them lag and tumble
 *   [data-parallax="8"]                             moves ±8% while it crosses the screen (negative = against the scroll)
 *   [data-scroll-out]                               top banner eases up and dims as you scroll past
 *   [data-line]                                     a rule that grows across as you scroll
 *   [data-count]                                    a number that counts up once
 * With "reduce motion" switched on, none of this runs and everything is simply shown.
 */

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && typeof document !== 'undefined') document.documentElement.classList.add('fx');
// Hold entrance animations while the loading screen covers the page, so they play where people can see them.
if (typeof document !== 'undefined' && document.getElementById('wewo-loader')) {
  gsap.globalTimeline.pause();
  whenLoaded.then(() => gsap.globalTimeline.resume());
}

const EASE = 'expo.out';
const IN_VIEW = 'top 88%';

function setup(el, done, sway) {
  if (done.has(el)) return;
  done.add(el);

  if (el.matches('[data-reveal]')) {
    const delay = Number(el.dataset.delay || 0);
    const st = { trigger: el, start: IN_VIEW, once: true };
    if (el.dataset.reveal === 'img') {
      const img = el.querySelector('img');
      gsap.fromTo(el, { clipPath: 'inset(16% 6% 0% 6% round 2rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 2rem)', duration: 1.5, delay, ease: 'expo.inOut', scrollTrigger: st, onComplete: () => { el.dataset.shown = ''; gsap.set(el, { clearProps: 'clipPath' }); } });
      if (img) gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2, delay, ease: EASE, scrollTrigger: { ...st } });
    } else {
      gsap.fromTo(el, { autoAlpha: 0, y: 56 }, { autoAlpha: 1, y: 0, duration: 1.2, delay, ease: EASE, scrollTrigger: st, clearProps: 'transform' });
    }
    return;
  }

  if (el.matches('[data-grain]')) {
    const depth = Number(el.dataset.grain || 1);
    const dir = depth * 7 % 2 > 1 ? 1 : -1;
    gsap.fromTo(el, { y: depth * 140 }, {
      y: -depth * 140, rotation: `+=${Math.round(dir * depth * 120)}`, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.4 },
    });
    const inner = el.firstElementChild;
    if (inner) sway.grains.push({ depth, rot: gsap.quickTo(inner, 'rotation', { duration: 1.1, ease: 'power3.out' }), y: gsap.quickTo(inner, 'y', { duration: 1.1, ease: 'power3.out' }) });
    return;
  }

  if (el.matches('svg[data-wheat]')) {
    gsap.set(el, { transformOrigin: '50% 100%' });
    sway.stalks.push(gsap.quickTo(el, 'rotation', { duration: 1.2, ease: 'power3.out' }));
    // The ear grows up from its stem as it scrolls into view.
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 50%', scrub: 1 },
    });
    gsap.fromTo(el, { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    return;
  }

  if (el.matches('[data-parallax]')) {
    const amount = Number(el.dataset.parallax || 8);
    // Inside a clipped frame, zoom a little so the moving picture never shows its edges.
    const clipped = el.parentElement && getComputedStyle(el.parentElement).overflow === 'hidden';
    const scale = clipped ? 1 + Math.abs(amount) / 40 : 1;
    gsap.fromTo(el, { yPercent: -amount, scale }, {
      yPercent: amount, scale, ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    return;
  }

  if (el.matches('[data-scroll-out]')) {
    gsap.to(el, { yPercent: 14, autoAlpha: 0.35, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    return;
  }

  if (el.matches('[data-line]')) {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 45%', scrub: 1 } });
    return;
  }

  if (el.matches('[data-count]')) {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const n = { v: 0 };
    el.textContent = '0';
    gsap.to(n, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: IN_VIEW, once: true }, onUpdate: () => { el.textContent = Math.round(n.v); } });
    return;
  }

  // Headings: words rise out of a mask.
  if (el.closest('[aria-roledescription="carousel"]')) return;
  const split = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'fx-word' });
  gsap.from(split.words, {
    yPercent: 110, duration: 1.1, stagger: 0.07, ease: EASE,
    delay: Number(el.closest('[data-reveal]')?.dataset.delay || 0),
    scrollTrigger: { trigger: el, start: IN_VIEW, once: true },
  });
}

const SELECTOR = '[data-grain], [data-reveal], svg[data-wheat], [data-parallax], [data-scroll-out], [data-line], [data-count], h1, .h-section, [data-split]';

/* Mount once in the public layout. Rebuilds on every page change. */
export default function ScrollFx() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const main = document.getElementById('main');
    if (!main || reduced) return undefined;
    const done = new WeakSet();
    const ctx = gsap.context(() => {}, main);
    const sway = { stalks: [], grains: [] };
    const scan = () => ctx.add(() => main.querySelectorAll(SELECTOR).forEach((el) => setup(el, done, sway)));
    scan();

    // Wind: scroll speed bends the wheat stalks and makes grains lag and tumble; they settle when scrolling stops.
    const clamp = gsap.utils.clamp;
    const wind = (v) => {
      sway.stalks.forEach((rot) => rot(clamp(-7, 7, -v / 260)));
      sway.grains.forEach((g) => { g.rot(clamp(-60, 60, (v / 45) * g.depth)); g.y(clamp(-40, 40, (v / 60) * g.depth)); });
    };
    let calm;
    ctx.add(() => ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => { wind(self.getVelocity()); calm?.kill(); calm = gsap.delayedCall(0.18, () => wind(0)); },
    }));

    // Pages fill in after their data loads: pick up new elements as they arrive.
    let refreshTimer;
    const refreshSoon = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150); };
    const mo = new MutationObserver((records) => {
      if (records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1 && !n.classList?.contains('fx-word') && !n.closest?.('.fx-word')))) {
        scan();
        refreshSoon();
      }
    });
    mo.observe(main, { childList: true, subtree: true });

    // Images and web fonts change the page height: re-measure when they land.
    const onLoad = (e) => { if (e.target.tagName === 'IMG') refreshSoon(); };
    main.addEventListener('load', onLoad, true);
    document.fonts?.ready.then(refreshSoon);
    const settle = setTimeout(() => ScrollTrigger.refresh(), 800); // after the page-in animation

    return () => {
      mo.disconnect();
      main.removeEventListener('load', onLoad, true);
      clearTimeout(refreshTimer);
      clearTimeout(settle);
      calm?.kill();
      ctx.revert();
    };
  }, [pathname]);

  return null;
}

/* Thin gold bar at the very top that fills as you scroll the page. */
export function ScrollProgress() {
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const tween = gsap.fromTo('#scroll-progress', { scaleX: 0 }, {
      scaleX: 1, ease: 'none', transformOrigin: 'left center',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);
  return <div id="scroll-progress" aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-gradient-to-r from-gold-600 via-gold to-gold-light motion-reduce:hidden" />;
}

/* Eased page scrolling for the public site; mount once in the public layout. */
export function SmoothScroll() {
  useLayoutEffect(() => { startSmooth(); return stopSmooth; }, []);
  return null;
}
