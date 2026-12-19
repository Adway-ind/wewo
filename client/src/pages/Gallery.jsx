import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import { api } from '../services/api';
import { Loading, PageHero, usePageTitle } from '../components/ui';
import { Reveal, SealBadge } from '../components/Brand';
import { pauseSmooth } from '../lib/smooth';

/* Full-screen photo viewer: arrows / swipe to move, Esc or the background to close. */
function Lightbox({ photos, index, onIndex, onClose }) {
  const photo = photos[index];
  const closeBtn = useRef(null);
  const touchX = useRef(null);
  const go = useCallback((d) => onIndex((index + d + photos.length) % photos.length), [index, photos.length, onIndex]);

  useEffect(() => {
    const opener = document.activeElement;
    pauseSmooth(true);
    closeBtn.current?.focus();
    return () => { pauseSmooth(false); opener?.focus?.(); };
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return createPortal(
    <div
      role="dialog" aria-modal="true" aria-label={photo.caption || 'Photo'}
      className="fixed inset-0 z-[80] flex animate-page-in flex-col bg-navy-900/95 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-6">
        <p className="text-sm text-white/70">{index + 1} / {photos.length}{photo.category && <span className="ml-3 text-gold">{photo.category}</span>}</p>
        <button ref={closeBtn} onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-gold hover:text-navy" aria-label="Close"><X className="h-5 w-5" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <img key={photo.id} src={photo.imageUrl} alt={photo.caption || ''} className="max-h-full max-w-full animate-page-in rounded-2xl object-contain shadow-2xl" />
        {photos.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-gold hover:text-navy sm:left-5" aria-label="Previous photo"><ChevronLeft className="h-6 w-6" /></button>
            <button onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-gold hover:text-navy sm:right-5" aria-label="Next photo"><ChevronRight className="h-6 w-6" /></button>
          </>
        )}
      </div>
      {photo.caption && <p className="px-6 pb-6 text-center font-display text-lg italic text-white">{photo.caption}</p>}
    </div>,
    document.body,
  );
}

export default function Gallery() {
  usePageTitle('Gallery');
  const [photos, setPhotos] = useState(null);
  const [group, setGroup] = useState('');
  const [open, setOpen] = useState(null);
  useEffect(() => { api.get('/gallery').then(({ data }) => setPhotos(data.photos)).catch(() => setPhotos([])); }, []);

  const groups = [...new Set((photos || []).map((p) => p.category).filter(Boolean))];
  const shown = (photos || []).filter((p) => !group || p.category === group);

  return (
    <>
      <PageHero kicker="Gallery" image={{ src: '/images/banner-gallery.webp', alt: 'Poori, bhatura, chapathi and porotta served on plates', width: 1080, height: 796 }} title={<>Inside <em className="font-normal text-gold-600">WEWO</em></>}>
        A look at our kitchen in Kattappana, our breads and the people who make them.
      </PageHero>

      <section className="container-x py-16 sm:py-20">
        {!photos ? <Loading /> : !photos.length ? (
          <Reveal className="grain relative mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-line bg-cream px-8 py-14 text-center">
            <SealBadge className="mx-auto h-28 w-28" />
            <h2 className="font-display mt-6 text-3xl font-semibold text-navy">Photos <em className="font-normal text-gold-600">coming soon</em></h2>
            <p className="mx-auto mt-3 max-w-sm text-muted">We are putting together photos of our kitchen and breads. In the meantime, have a look at our products.</p>
            <Link to="/products" className="btn-navy mt-7">View Products <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        ) : (
          <>
            {groups.length > 1 && (
              <div className="mb-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
                {[['', 'All'], ...groups.map((g) => [g, g])].map(([v, l]) => (
                  <button key={l} onClick={() => setGroup(v)} aria-pressed={group === v}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition ${group === v ? 'bg-navy text-white' : 'bg-white text-navy ring-1 ring-line hover:ring-gold'}`}>{l}</button>
                ))}
              </div>
            )}
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              {shown.map((p, i) => (
                <Reveal key={p.id} img delay={(i % 3) * 90} className="group relative mb-5 block break-inside-avoid overflow-hidden rounded-[1.5rem] bg-cream">
                  <button type="button" onClick={() => setOpen(i)} className="block w-full text-left" aria-label={`Open photo${p.caption ? `: ${p.caption}` : ''}`}>
                    <img src={p.imageUrl} alt={p.caption || ''} loading="lazy" className="w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
                    {(p.caption || p.category) ? (
                      <>
                        {/* Dark fade under the caption so it reads on light and dark photos; always shown (phones have no hover) */}
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-navy-900/90 via-navy-900/45 to-transparent transition duration-500 group-hover:from-navy-900/95" />
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-6 pb-5 pt-10 text-white">
                          <span className="min-w-0 pl-0.5">
                            {p.category && <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-gold">{p.category}</span>}
                            {p.caption && <span className="font-display mt-1 block text-lg font-medium italic leading-snug [text-shadow:0_1px_8px_rgba(0,0,0,.45)]">{p.caption}</span>}
                          </span>
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition duration-300 group-hover:bg-gold group-hover:text-navy"><Expand className="h-4 w-4" /></span>
                        </span>
                      </>
                    ) : (
                      <span className="pointer-events-none absolute bottom-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-navy/60 text-white opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100"><Expand className="h-4 w-4" /></span>
                    )}
                  </button>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      {open != null && shown[open] && <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
