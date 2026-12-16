/*
 * Hides the loading screen in index.html once the site is ready: the app has drawn its first page
 * and the page's images and fonts have loaded. It stays at least a moment (so it doesn't flash)
 * and never longer than a few seconds (so a slow photo can't hold the site back).
 */
const MIN_MS = 700;
const MAX_MS = 4000;

let release;
/** Resolves when the loading screen starts to fade (at once if there is none), so entrance animations play in view. */
export const whenLoaded = new Promise((r) => { release = r; });
if (typeof document === 'undefined' || !document.getElementById('wewo-loader')) release();

export function hideLoader() {
  const el = document.getElementById('wewo-loader');
  if (!el) { release(); return; }
  const started = performance.now();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    const wait = Math.max(0, MIN_MS - performance.now());
    setTimeout(() => {
      el.classList.add('is-done');
      release();
      setTimeout(() => el.remove(), 650);
    }, wait);
  };
  const ready = () => (document.fonts?.ready ?? Promise.resolve()).then(finish, finish);
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, { once: true });
  setTimeout(finish, Math.max(0, MAX_MS - started));
}
