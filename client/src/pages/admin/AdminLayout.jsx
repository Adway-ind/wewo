import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, MessageSquare, UserCog, KeyRound, Settings, ScrollText, GalleryHorizontal, Images, Menu, X, ExternalLink, LogOut, Store, Briefcase } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AppContext';
import { Logo } from '../../layouts/PublicLayout';

const GROUPS = [
  { title: 'Overview', items: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare, badge: 'enquiries' },
    { to: '/admin/careers', label: 'Careers', icon: Briefcase, badge: 'applications' },
  ] },
  { title: 'Website', items: [
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/banners', label: 'Home banners', icon: GalleryHorizontal },
    { to: '/admin/gallery', label: 'Gallery', icon: Images },
    { to: '/admin/shops', label: 'Where to buy', icon: Store },
  ] },
  { title: 'Team & account', items: [
    { to: '/admin/staff', label: 'Staff', icon: UserCog, admin: true },
    { to: '/admin/settings', label: 'Settings', icon: Settings, admin: true },
    { to: '/admin/audit', label: 'Audit log', icon: ScrollText, admin: true },
    { to: '/admin/password', label: 'Change password', icon: KeyRound },
  ] },
];

/** New enquiries / applications, for the sidebar badges. Refreshes on page change and on 'wewo:admin-counts'. */
function useCounts() {
  const { pathname } = useLocation();
  const [counts, setCounts] = useState({});
  useEffect(() => {
    let live = true;
    const load = () => api.get('/admin/counts').then(({ data }) => live && setCounts(data)).catch(() => {});
    load();
    window.addEventListener('wewo:admin-counts', load);
    return () => { live = false; window.removeEventListener('wewo:admin-counts', load); };
  }, [pathname]);
  return counts;
}

const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

export default function AdminLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const counts = useCounts();
  useEffect(() => setOpen(false), [pathname]);

  const link = ({ isActive }) => `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition duration-200 ${isActive ? 'bg-white/[0.08] text-white before:absolute before:inset-y-2 before:-left-4 before:w-1 before:rounded-r-full before:bg-gold' : 'text-white/65 hover:bg-white/[0.05] hover:text-white'}`;

  const sidebar = (
    <div className="grain grain-dark relative flex h-full flex-col overflow-y-auto bg-gradient-to-b from-navy via-navy to-navy-900 px-4 py-5">
      <Link to="/admin" className="mb-7 flex items-center gap-3 px-2">
        <Logo light className="h-9" />
        <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gold ring-1 ring-gold/30">Admin</span>
      </Link>
      <nav className="flex-1 space-y-6" aria-label="Admin">
        {GROUPS.map((g) => {
          const items = g.items.filter((n) => !n.admin || isAdmin);
          if (!items.length) return null;
          return (
            <div key={g.title}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">{g.title}</p>
              <div className="space-y-0.5">
                {items.map(({ to, label, icon: Icon, end, badge }) => (
                  <NavLink key={to} to={to} end={end} className={link}>
                    {({ isActive }) => (
                      <>
                        <span className={`grid h-8 w-8 place-items-center rounded-lg transition ${isActive ? 'bg-gold text-navy' : 'bg-white/5 text-white/70 group-hover:text-gold'}`}><Icon className="h-4 w-4" /></span>
                        {label}
                        {badge && counts[badge] > 0 && <span className="ml-auto min-w-6 rounded-full bg-gold px-1.5 py-0.5 text-center text-[11px] font-extrabold text-navy" aria-label={`${counts[badge]} new`}>{counts[badge]}</span>}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-extrabold text-navy">{initials(user.name)}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-white">{user.name}</span>
            <span className="block text-xs capitalize text-white/55">{user.role}</span>
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link to="/" className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"><ExternalLink className="h-3.5 w-3.5" /> Website</Link>
          <button onClick={async () => { await logout(); navigate('/'); }} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 px-2 py-2 text-xs font-semibold text-white/75 transition hover:bg-red-500/20 hover:text-white"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F2EC]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-[17rem] shadow-2xl animate-page-in">
            {sidebar}
            <button className="absolute right-3 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-4 w-4" /></button>
          </aside>
        </div>
      )}
      <div className="lg:pl-[17rem]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line/80 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-10">
          <button className="grid h-10 w-10 place-items-center rounded-xl text-navy hover:bg-off lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <span className="font-extrabold text-navy lg:hidden">WEWO Admin</span>
          <span className="hidden text-sm text-muted lg:block">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <div className="ml-auto flex items-center gap-2">
            {counts.enquiries + counts.applications > 0 && (
              <Link to={counts.enquiries ? '/admin/enquiries' : '/admin/careers'} className="hidden items-center gap-2 rounded-full bg-gold-light px-3.5 py-1.5 text-xs font-bold text-navy ring-1 ring-gold/50 transition hover:bg-gold sm:inline-flex">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-600 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-gold-600" /></span>
                {counts.enquiries + counts.applications} waiting
              </Link>
            )}
            <Link to="/" target="_blank" className="btn-outline px-4 py-2 text-xs"><ExternalLink className="h-3.5 w-3.5" /> View website</Link>
          </div>
        </header>
        <main key={pathname} className="mx-auto max-w-7xl animate-page-in p-4 sm:p-6 lg:p-10"><Outlet /></main>
      </div>
    </div>
  );
}

/** Page header: optional kicker and icon, title, description and actions. */
export function AdminTitle({ title, children, actions, kicker, icon: Icon }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        {Icon && <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy text-gold shadow-[0_14px_30px_-16px_rgba(11,40,71,.9)] sm:grid"><Icon className="h-6 w-6" /></span>}
        <div>
          {kicker && <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-600">{kicker}</p>}
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{title}</h1>
          {children && <p className="mt-1 max-w-2xl text-sm text-muted">{children}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
