import { useEffect, useRef, useState } from 'react';
import { FSSAI_LICENCE } from '../lib/fssai';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, LayoutDashboard, ArrowRight, Home as HomeIcon, Info, Wheat, ShieldCheck, Images, MessageCircle, ChevronRight, Briefcase } from 'lucide-react';
import { useAuth, useSettings } from '../context/AppContext';
import ScrollFx, { ScrollProgress, SmoothScroll } from '../components/ScrollFx';
import ChatBot from '../components/ChatBot';
import ImageGuard from '../components/ImageGuard';
import { useJsonLd } from '../lib/seo';
import { orgLd, websiteLd } from '../lib/seoLd';
import { scrollToTop, pauseSmooth } from '../lib/smooth';

// WEWO Foods logo: navy for light backgrounds, white (see-through wheat) for navy backgrounds.
export const LOGO_URL = '/brand/wewo-logo.webp';
export const LOGO_LIGHT_URL = '/brand/wewo-logo-light.webp';
export const LOGO_GOLD_URL = '/brand/wewo-logo-gold.webp'; // all-gold version, used in the footer

export function Logo({ className = 'h-12', light = false, gold = false }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return <span className={`inline-flex items-center text-lg font-extrabold tracking-wide ${gold ? 'text-gold' : light ? 'text-white' : 'text-navy'} ${className}`}>WEWO</span>;
  }
  if (gold) return <img src={LOGO_GOLD_URL} alt="WEWO Foods" width="630" height="155" className={`w-auto ${className}`} onError={() => setBroken(true)} />;
  return <img src={light ? LOGO_LIGHT_URL : LOGO_URL} alt="WEWO Foods" width="1968" height="640" className={`w-auto ${className}`} onError={() => setBroken(true)} />;
}

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/quality', label: 'Quality' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/where-to-buy', label: 'Where to buy' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const { isStaff } = useAuth();
  const settings = useSettings();
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkCls = ({ isActive }) => `relative px-3 py-2 text-sm font-semibold transition after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300 ${isActive ? 'text-navy after:scale-x-100' : 'text-slate-navy hover:text-navy after:scale-x-0 hover:after:scale-x-100'}`;

  return (
    <>
      {settings?.announcement?.enabled && settings.announcement.text && (
        <div className="bg-navy px-4 py-2 text-center text-xs font-medium tracking-wide text-white/90 sm:text-sm"><span className="mr-2 text-gold">✦</span>{settings.announcement.text}<span className="ml-2 text-gold">✦</span></div>
      )}
      <header className={`sticky top-0 z-40 transition-all duration-500 ${scrolled ? 'border-b border-line/70 bg-white/90 shadow-[0_12px_30px_-24px_rgba(11,40,71,.5)] backdrop-blur-xl' : 'border-b border-transparent bg-white'}`}>
        <div className={`container-x flex items-center justify-between gap-4 transition-all duration-500 ${scrolled ? 'h-16' : 'h-20'}`}>
          <Link to="/" aria-label="WEWO Foods home"><Logo className={`transition-all duration-500 ${scrolled ? 'h-10' : 'h-12'}`} /></Link>
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>{n.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-1.5">
            {isStaff && (
              <Link to="/admin" reloadDocument className="btn-ghost hidden px-3 sm:inline-flex"><LayoutDashboard className="h-4 w-4" /> Admin</Link>
            )}
            <Link to="/contact" className="btn-gold hidden px-5 sm:inline-flex">Enquire now <ArrowRight className="h-4 w-4" /></Link>
            <button className="btn-ghost px-3 xl:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      {/* Outside the header: its blur would otherwise trap the fixed sidebar inside it */}
      <MobileSidebar open={open} onClose={() => setOpen(false)} />
    </>
  );
}

const NAV_ICONS = { '/': HomeIcon, '/about': Info, '/products': Wheat, '/quality': ShieldCheck, '/gallery': Images, '/where-to-buy': MapPin, '/careers': Briefcase, '/contact': MessageCircle };

/** Slide-in menu for phones and tablets (below the xl breakpoint). */
function MobileSidebar({ open, onClose }) {
  const { isStaff } = useAuth();
  const b = useSettings()?.business;
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    pauseSmooth(true); // page underneath stays put
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => panel.current?.querySelector('a,button')?.focus(), 50);
    return () => { pauseSmooth(false); window.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, onClose]);

  const item = ({ isActive }) => `group flex items-center gap-3 rounded-2xl px-3 py-3 font-semibold transition ${isActive ? 'bg-gold-light/80 text-navy' : 'text-slate-navy hover:bg-cream'}`;
  const icon = (Icon) => <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream text-gold-600 transition group-hover:bg-white"><Icon className="h-[18px] w-[18px]" /></span>;
  const tel = b?.phone ? `tel:+91${b.phone.replace(/\D/g, '').slice(-10)}` : null;

  return (
    <div className={`fixed inset-0 z-[60] xl:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open} inert={!open || undefined}>
      <div onClick={onClose} className={`absolute inset-0 bg-navy-900/55 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside
        ref={panel} role="dialog" aria-modal="true" aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-white transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.2,.85,.25,1)] ${open ? 'translate-x-0 shadow-[-30px_0_60px_-30px_rgba(11,40,71,.6)]' : 'translate-x-full shadow-none'}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <Link to="/" onClick={onClose} aria-label="WEWO Foods home"><Logo className="h-10" /></Link>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-cream text-navy transition hover:bg-gold" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Mobile">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} onClick={onClose} className={item}>{icon(NAV_ICONS[n.to] || ChevronRight)}{n.label}<ChevronRight className="ml-auto h-4 w-4 text-line transition group-hover:text-gold-600" /></NavLink>)}
          {isStaff && <><div className="my-3 border-t border-line" /><NavLink to="/admin" reloadDocument onClick={onClose} className={item}>{icon(LayoutDashboard)}Admin panel</NavLink></>}
        </nav>

        <div className="space-y-3 border-t border-line bg-cream/60 px-5 py-5">
          <Link to="/contact" onClick={onClose} className="btn-gold w-full py-3">Enquire now <ArrowRight className="h-4 w-4" /></Link>
          {tel && <a href={tel} className="flex items-center justify-center gap-2 text-sm font-semibold text-navy"><Phone className="h-4 w-4 text-gold-600" /> Call {b.phone}</a>}
        </div>
      </aside>
    </div>
  );
}

function Footer() {
  const settings = useSettings();
  const b = settings?.business;
  const col = 'text-sm text-white/65 hover:text-gold transition';
  return (
    <footer className="grain grain-dark relative mt-28 overflow-hidden bg-navy-900 text-white">
      <div className="container-x relative">
        <div className="flex flex-col gap-8 border-b border-white/10 py-16 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">Wheat Wonder Foods</p>
            <p className="font-display mt-5 max-w-2xl text-4xl leading-[1.05] sm:text-6xl">Good food. <em className="text-gold">Made convenient.</em></p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/products" className="btn-gold px-6 py-3">View Products</Link>
            <Link to="/contact" className="btn border border-white/25 px-6 py-3 text-white hover:border-gold hover:text-gold">Send an enquiry</Link>
          </div>
        </div>
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Logo gold className="h-14" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">Chapathi, Poori, Porotta and Bhatura, made in Kattappana for homes, shops and businesses across Idukki.</p>
            <Link to="/quality" className="mt-6 inline-flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 transition hover:border-gold/60 hover:bg-white/10" aria-label={`FSSAI licence number ${FSSAI_LICENCE}`}>
              <img src="/brand/fssai-logo-white.webp" alt="FSSAI" width="237" height="118" loading="lazy" className="h-9 w-auto" />
              <span className="h-8 w-px bg-white/20" aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold">Lic. No.</span>
                <span className="block text-sm font-semibold tracking-wide tabular-nums text-white">{FSSAI_LICENCE}</span>
              </span>
            </Link>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Products</h3>
            <ul className="mt-5 space-y-3">
              <li><Link className={col} to="/products">All products</Link></li>
              <li><Link className={col} to="/products/chapathi">Chapathi</Link></li>
              <li><Link className={col} to="/products/poori">Poori</Link></li>
              <li><Link className={col} to="/products/porotta">Porotta</Link></li>
              <li><Link className={col} to="/products/bhatura">Bhatura</Link></li>
              <li><Link className={col} to="/where-to-buy">Where to buy</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Company</h3>
            <ul className="mt-5 space-y-3">
              <li><Link className={col} to="/about">About WEWO</Link></li>
              <li><Link className={col} to="/quality">Quality &amp; Production</Link></li>
              <li><Link className={col} to="/gallery">Gallery</Link></li>
              <li><Link className={col} to="/contact?topic=wholesale">Wholesale supply</Link></li>
              <li><Link className={col} to="/contact?topic=distributor">Become a distributor</Link></li>
              <li><Link className={col} to="/careers">Careers</Link></li>
              <li><Link className={col} to="/contact">Contact us</Link></li>
              <li><Link className={col} to="/policies/privacy">Privacy policy</Link></li>
              <li><Link className={col} to="/policies/terms">Terms of use</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Contact</h3>
            {b && (
              <ul className="mt-5 space-y-4 text-sm text-white/80">
                <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><a href={`tel:+91${b.phone.replace(/\D/g, '').slice(-10)}`} className="hover:text-gold">{b.phone}</a></li>
                <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><a href={`mailto:${b.email}`} className="break-all hover:text-gold">{b.email}</a></li>
                <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{b.address}</span></li>
              </ul>
            )}
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/45 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} WEWO Foods. All rights reserved.</span>
          <span>Kattappana · Idukki · Kerala</span>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  const { pathname } = useLocation();
  useEffect(() => { scrollToTop(); }, [pathname]);
  const settings = useSettings();
  useJsonLd('org', settings && orgLd(settings.business, settings.ordering, window.location.origin));
  useJsonLd('website', websiteLd(window.location.origin));
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-navy">Skip to content</a>
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <main id="main" key={pathname} className="flex-1 overflow-x-clip animate-page-in"><Outlet /></main>
      <ScrollFx />
      <Footer />
      <ChatBot />
      <ImageGuard />
    </div>
  );
}
