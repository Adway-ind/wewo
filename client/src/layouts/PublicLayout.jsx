import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, LayoutDashboard, ArrowRight } from 'lucide-react';
import { useAuth, useSettings } from '../context/AppContext';
import ScrollFx, { ScrollProgress, SmoothScroll } from '../components/ScrollFx';
import { scrollToTop } from '../lib/smooth';
import { WheatStalk } from '../components/Brand';

// Hosted by the current site until WEWO sends the original logo file.
export const LOGO_URL = 'https://wewofoods.com/wp-content/uploads/2021/08/Untitled-300-x-125-px.png';

export function Logo({ className = 'h-12' }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return <span className={`inline-flex items-center rounded-md bg-navy px-3 text-lg font-extrabold tracking-wide text-gold ${className}`}>WEWO</span>;
  }
  return <img src={LOGO_URL} alt="WEWO Foods" className={`w-auto rounded-md ${className}`} onError={() => setBroken(true)} />;
}

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/quality', label: 'Quality' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/become-a-distributor', label: 'Distributors' },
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
              <Link to="/admin" className="btn-ghost hidden px-3 sm:inline-flex"><LayoutDashboard className="h-4 w-4" /> Admin</Link>
            )}
            <Link to="/contact" className="btn-gold hidden px-5 sm:inline-flex">Enquire now <ArrowRight className="h-4 w-4" /></Link>
            <button className="btn-ghost px-3 xl:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-line bg-white xl:hidden" aria-label="Mobile">
            <div className="container-x flex flex-col py-3">
              {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `rounded-xl px-3 py-3 font-semibold ${isActive ? 'bg-gold-light/70 text-navy' : 'text-slate-navy'}`}>{n.label}</NavLink>)}
              {isStaff && <NavLink to="/admin" className="rounded-xl px-3 py-3 font-semibold text-slate-navy">Admin panel</NavLink>}
              <Link to="/contact" className="btn-gold mt-3 py-3">Enquire now <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

function Footer() {
  const settings = useSettings();
  const b = settings?.business;
  const col = 'text-sm text-white/65 hover:text-gold transition';
  return (
    <footer className="grain grain-dark relative mt-28 overflow-hidden bg-navy-900 text-white">
      <WheatStalk className="pointer-events-none absolute -right-6 top-10 h-[420px] w-auto text-gold/10" strokeWidth={1} />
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
            <Logo className="h-12" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">Chapathi, Poori, Porotta and Bhatura, made in Kattappana for homes, shops and businesses across Idukki.</p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Products</h3>
            <ul className="mt-5 space-y-3">
              <li><Link className={col} to="/products">All products</Link></li>
              <li><Link className={col} to="/products/chapathi">Chapathi</Link></li>
              <li><Link className={col} to="/products/poori">Poori</Link></li>
              <li><Link className={col} to="/products/porotta">Porotta</Link></li>
              <li><Link className={col} to="/products/bhatura">Bhatura</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Company</h3>
            <ul className="mt-5 space-y-3">
              <li><Link className={col} to="/about">About WEWO</Link></li>
              <li><Link className={col} to="/quality">Quality &amp; Production</Link></li>
              <li><Link className={col} to="/wholesale">Wholesale supply</Link></li>
              <li><Link className={col} to="/become-a-distributor">Become a distributor</Link></li>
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
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-navy">Skip to content</a>
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <main id="main" key={pathname} className="flex-1 overflow-x-clip animate-page-in"><Outlet /></main>
      <ScrollFx />
      <Footer />
    </div>
  );
}
