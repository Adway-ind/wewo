import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/*
 * Smooth (eased) page scrolling for the public website, driven by GSAP's clock so scroll animations stay in sync.
 * Uses the browser's own scrolling underneath, so sticky elements, keyboard and touch work as usual.
 * Off when the visitor's device asks for reduced motion.
 */

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = -96; // keep targets clear of the sticky header
let lenis = null;
let tick = null;

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function startSmooth() {
  if (lenis || reduced()) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: { offset: HEADER_OFFSET }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

export function stopSmooth() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  gsap.ticker.lagSmoothing(500, 33);
  lenis.destroy();
  lenis = null;
  tick = null;
}

/* Glide to an element (or a y position). Falls back to the browser when smooth scrolling is off. */
export function scrollToTarget(target, { immediate = false, offset = HEADER_OFFSET } = {}) {
  if (!target && target !== 0) return;
  if (lenis) { lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : offset, immediate, duration: 1.4, force: true }); return; }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  else target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

/* Freeze page scrolling while an overlay (like the photo viewer) is open. */
export function pauseSmooth(paused) {
  if (lenis) { if (paused) lenis.stop(); else lenis.start(); }
  document.documentElement.style.overflow = paused ? 'hidden' : '';
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}
