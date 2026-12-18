import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, X } from 'lucide-react';

/*
 * Discourages copying WEWO's photos from the public website (not the admin panel):
 * right-click "Save image", dragging a photo out, long-press on phones and Ctrl/Cmd+S are blocked,
 * and a copyright warning appears instead. (No website can stop screenshots; this stops the easy ways.)
 * The CSS half lives in index.css (.protect-images).
 */
const LONG_PRESS_MS = 550;
const isImage = (el) => !!el?.closest?.('img, picture, svg image, video');

export default function ImageGuard() {
  const [open, setOpen] = useState(false);
  const hideTimer = useRef(0);

  const warn = useCallback(() => {
    setOpen(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setOpen(false), 5000);
  }, []);

  useEffect(() => {
    let pressTimer = 0;
    const onContext = (e) => { if (isImage(e.target)) { e.preventDefault(); warn(); } };
    const onDrag = (e) => { if (isImage(e.target)) { e.preventDefault(); warn(); } };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); warn(); }
    };
    // iPhone/iPad give no right-click event on long-press, so time the press ourselves.
    const onTouchStart = (e) => {
      if (e.touches.length !== 1 || !isImage(e.target)) return;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(warn, LONG_PRESS_MS);
    };
    const cancelPress = () => clearTimeout(pressTimer);

    document.addEventListener('contextmenu', onContext);
    document.addEventListener('dragstart', onDrag);
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', cancelPress, { passive: true });
    document.addEventListener('touchend', cancelPress);
    document.addEventListener('touchcancel', cancelPress);
    document.documentElement.classList.add('protect-images');
    return () => {
      clearTimeout(pressTimer);
      clearTimeout(hideTimer.current);
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('dragstart', onDrag);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', cancelPress);
      document.removeEventListener('touchend', cancelPress);
      document.removeEventListener('touchcancel', cancelPress);
      document.documentElement.classList.remove('protect-images');
    };
  }, [warn]);

  if (!open) return null;
  return (
    <div role="alert" className="fixed inset-x-4 top-24 z-[90] mx-auto flex max-w-md animate-page-in items-start gap-4 rounded-3xl bg-navy p-5 text-white shadow-[0_30px_60px_-20px_rgba(11,40,71,.7)] ring-1 ring-gold/40">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold text-navy"><ShieldAlert className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Images are protected</p>
        <p className="mt-1 text-sm leading-relaxed text-white/75">
          All photos on this website are © WEWO Foods and can't be downloaded or reused without permission.
          {' '}<Link to="/contact" onClick={() => setOpen(false)} className="font-semibold text-gold underline underline-offset-2">Contact us</Link> if you'd like to use them.
        </p>
      </div>
      <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
    </div>
  );
}
