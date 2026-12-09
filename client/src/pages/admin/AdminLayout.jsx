import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, MessageSquare, UserCog, KeyRound, Settings, ScrollText, GalleryHorizontal, Images, Menu, X, ExternalLink, LogOut, Store } from 'lucide-react';
import { useAuth } from '../../context/AppContext';
import { Logo } from '../../layouts/PublicLayout';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/banners', label: 'Home banners', icon: GalleryHorizontal },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/shops', label: 'Where to buy', icon: Store },
  { to: '/admin/staff', label: 'Staff', icon: UserCog, admin: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings, admin: true },
  { to: '/admin/audit', label: 'Audit log', icon: ScrollText, admin: true },
  { to: '/admin/password', label: 'Change password', icon: KeyRound },
];

export default function AdminLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => !n.admin || isAdmin);
  const link = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-gold text-navy' : 'text-white/75 hover:bg-white/10 hover:text-white'}`;

  const sidebar = (
    <div className="flex h-full flex-col bg-navy p-4">
      <Link to="/admin" className="mb-6 flex items-center gap-3 px-2"><Logo light className="h-9" /><span className="text-xs font-bold uppercase tracking-widest text-gold">Admin</span></Link>
      <nav className="flex-1 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={link} onClick={() => setOpen(false)}><Icon className="h-4 w-4" /> {label}</NavLink>)}
      </nav>
      <div className="mt-4 space-y-1 border-t border-white/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-white/70 hover:text-white"><ExternalLink className="h-4 w-4" /> View website</Link>
        <button onClick={async () => { await logout(); navigate('/'); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-white/70 hover:text-white"><LogOut className="h-4 w-4" /> Sign out</button>
        <p className="px-3 pt-2 text-xs text-white/50">{user.name} · {user.role}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-off">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
          <button className="btn-ghost px-2" onClick={() => setOpen(true)} aria-label="Open menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <span className="font-extrabold text-navy">WEWO Admin</span>
        </header>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}

export function AdminTitle({ title, children, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">{title}</h1>
        {children && <p className="mt-1 text-sm text-muted">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
